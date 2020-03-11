/**
 * /card.html page.
 */
define([
    'jquery',
    'jqueryValidate',
    'handlebars',
    'select2',
    'opflow/model/bundles',
    'opflow/model/cards',
    'opflow/model/flows',
    'opflow/model/item',
    'opflow/model/procedures',
    'opflow/model/room',
    'opflow/model/specialty',
    'opflow/model/users',
    'text!opflow/view/card/app-content-header.html',
    'text!opflow/view/card/card-import-template.html',
    'text!opflow/view/card/tabs.html',
    'text!opflow/view/card/update-card-template.html',
    'text!opflow/view/flow-list/list.html',
    'opflow/controller/flow-partial',
    'text!opflow/view/room-setup-list/list.html',
    'opflow/controller/room-setup-partial',
    'opflow/controller/debrief',
    'text!opflow/view/partials/surgery-procedure-modals.html',
    'text!opflow/view/partials/edit-notification-modal.html'
], function(
    $,
    validate,
    hbr,
    select2,
    bundles,
    cards,
    flows,
    item,
    procedures,
    room,
    specialties,
    users,
    headerTemplate,
    cardImportTemplate,
    tabsTemplate,
    updateCardTemplate,
    flowListTemplate,
    flowPartial,
    roomSetupsListTemplate,
    roomSetupPartial,
    debriefController,
    surgeryProcedureModalsTemplate,
    editNotificationModal
) {

    /**
     * Set the default cardId.
     * @type {Number}
     */
    var cardId = null;

    var availableItems = {};

    var $addItemModal = $('#add-item-modal');

    var loadedCard = {};
    var _compiledImportSection = null;

    /**
     * Default flow id
     * @type {Number}
     */
    var flowId = 0;

    /**
     * Initialize the page.
     */
    var init = function() {

        $('#edit-notification-modal').html(editNotificationModal);
        
        $('#update-card-form').validate({
            rules: {
                'card-name': { required: true },
                'importSurgeon': { required: true },
                'importProcedure': { required: true }
            },
            messages: {
                'card-name': {
                    required: 'Card name required'
                },
                'importSurgeon': {
                    required: 'import surgeon required'
                },
                'importProcedure': {
                    required: 'import procedure required'
                }
            },
            success: 'valid'
        });

        cardId = window.getParameterByName('cardId');
        var $tabsTarget = $('#tabs-target');

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeaderTemplate = hbr.compile(headerTemplate);
        var compiledHeaderTemplateContext = {
            cardData: {},
            cardUsers: [],
            bundles: [],
            opflow: OpFlow
        };
        var compiledCardTemplate = hbr.compile(tabsTemplate);
        var compiledCardTemplateContext = { items: [] };

        // Fetch a list of available users
        users.searchUsers(null,
            1,
            function(users) {
                var $userIdSelect = $('#new-user-id'); // adding surgeons to card
                var $surgeonSelect = $('#surgeon'); // new card owner
                $.each(users,
                    function(i, user) {
                        var option = '<option value="' +
                            user.UserID +
                            '">' +
                            user.LastName +
                            ', ' +
                            user.FirstName +
                            '</option>';

                        $userIdSelect.append($(option));
                        $surgeonSelect.append($(option));
                    });
            });

            cards.getDetails(cardId,
                function(cardData) {
                    loadedCard = cardData.Card;
                    initializeUpdateCardModal(cardData);

                    if (cardId == null) {

                        // If the request is for a new card, display a blank page.
                        $('#tabs-target').html(compiledCardTemplate(compiledCardTemplateContext));

                        // Display the modal allowing users to enter new card data.
                        $('#update-card-modal').modal('show');

                    } else {
                        $('#new-room-setup-btn').attr('href', 'room-setup.html?cardId=' + cardId);

                        compiledCardTemplateContext.items = loadedCard.CardItems;
                        compiledCardTemplateContext.surgeryAdditionalItems = loadedCard.SurgeryAdditionalItems;

                        $('#tabs-target').html(compiledCardTemplate(compiledCardTemplateContext));

                        flowId = loadedCard.TemplateFlowID;

                        // Fetch flow data
                        if (flowId != null && flowId != 0) {
                            flowPartial.setFlowId(flowId);
                            flowPartial.refreshPage();

                            // TODO: Refactor so that an API call to get flow data is done only once.
                            flows.get(flowId,
                                function(data) {
                                    debriefController.setFlowOnly(true);
                                    debriefController.loadFlow(data);
                                    debriefController.assignRefreshCommand(flowPartial.refreshPage);
                                });
                        }

                        compiledHeaderTemplateContext = {
                            cardData: loadedCard,
                            cardUsers: loadedCard.Users,
                            bundles: loadedCard.Bundles,
                            cardProcedures: loadedCard.CardProcedures,
                            opflow: OpFlow
                        };

                        // Insert the compiled app-header-template into the DOM.
                        $('#content-app-heading').html(compiledHeaderTemplate(compiledHeaderTemplateContext));

                        roomSetupPartial.showRoomSetup(loadedCard.TemplateRoomSetupID, true, function() {});

                        // Load procedures dropdown
                        procedures.find(function(procedureData) {
                            var procedureEditModalTemplate = hbr.compile(surgeryProcedureModalsTemplate);
                            $('#card-procedure-edit-modal-container').html(procedureEditModalTemplate(procedureData));

                            $('#new-procedure-cpt').select2({ width: '500px' });
                        });
                }
            });

        cards.getImportSurgeons(function (data) {
            var compiledImportTemplate = hbr.compile(cardImportTemplate);
            _compiledImportSection = compiledImportTemplate({ surgeons: data.Surgeons });

            addImportSource();
        });

        // Event handler for Select Flow modal
        $tabsTarget.on('click',
            '#select-flow-modal-link',
            function(e) {
                showSelectFlowModal();
            });
        // Event handler for Select Room Setup modal
        $tabsTarget.on('click',
            '#select-room-setup-modal-link',
            function(e) {
                showSelectRoomSetupModal();
            });

        // Event handler for Debrief modal dialog button
        $('.content-wrapper').on('click',
            '#edit-room-setup-modal-link',
            function(e) {
                window.location = '/room-setup.html?roomSetupId=' + loadedCard.TemplateRoomSetupID;
            });

        // Event handler to edit card items
        $tabsTarget.on('click', '.show-edit-item', showEditItem);

        // Event handler to delete card items
        $tabsTarget.on('click', '.item-delete', deleteItem);

        $('#update-card-modal').on('click', '.procedure-add', addProcedureGroup);
        $('#update-card-modal').on('click', '.procedure-delete', removeProcedureGroup);

        // Event handler for Select Flow button
        $('#select-flow-modal').on('click',
            '.select-flow-button',
            function(e) {
                assignFlowToCard($(this).data('flow-id'));
            });

        // Event handler for delete Flow button
        $('#select-flow-modal').on('click',
            '.delete-flow-button',
            function(e) {
                e.preventDefault();
                deleteFlow($(this).data('flow-id'));
            });

        // Event handler for Select Room Setup button
        $('#select-room-setup-modal').on('click',
            '.select-room-setup-btn',
            function(e) {
                assignRoomSetupToCard($(this).data('id'));
            });

        // Event handler for Delete Room Setup button
        $('#select-room-setup-modal').on('click',
            '.delete-room-setup-btn',
            function(e) {
                e.preventDefault();
                deleteRoomSetup($(this).data('id'));
            });

        // Event handler for Delete Room Setup button
        $('#add-import-btn').on('click',
            function(e) {
                e.preventDefault();
                addImportSource();
            });

        $('#content-app-heading').on('click',
            '#update-card-btn',
            function(e) {
                e.preventDefault();
                setupEditCardDialog();

                $('#save-card-btn').data('mode', 'edit');

                $('.new-card-field').hide();
                $('.initialize-card-field').hide();
                $('.edit-card-field').show();

                $('#update-card-modal').modal('show');
            });

        $('#content-app-heading').on('click',
            '#initialize-card-btn',
            function(e) {
                e.preventDefault();
                setupEditCardDialog();

                $('#save-card-btn').data('mode', 'initialize');

                $('.new-card-field').hide();
                $('.edit-card-field').hide();
                $('.initialize-card-field').show();

                $('#update-card-modal').modal('show');
            });

        $('#specialty').on('change',
            function(e) {
                updateNewCardBundles($(this));
            });

        $('#card-import-procedure-selection').on('change',
            '.import-surgeon',
            function(e) {
                updateImportProcedures($(this));
            });

        $('#card-import-procedure-selection').on('click',
            '.delete-import-button',
            function(e) {
                e.preventDefault();
                $(this).closest('.card-import-section').remove();
            });

        $tabsTarget.on('click',
            '.new-item-btn',
            function(e) {
                e.preventDefault();
                showAddItemModal($(this).data('item-type'));
            });

        $('#add-item-btn').on('click',
            function(e) {
                e.preventDefault();
                item.addToCard(
                    cardId,
                    $('#new-card-item-id').val(),
                    $('#new-card-item-open-qty').val(),
                    $('#new-card-item-hold-qty').val(),
                    function(data) {
                        window.location.reload();
                    }
                );
            });

        $('#content-app-heading').on('click',
            '#add-surgeon-btn',
            function(e) {
                e.preventDefault();
                $('#add-surgeon-modal').modal('show');
            });

        $('#save-surgeon-btn').on('click',
            function(e) {
                cards.addUser(cardId,
                    $('#new-user-id').val(),
                    function(data) {
                        window.location.reload();
                    });
            });

        // Event handler for Add Procedure button
        $('#content-app-heading').on('click',
            '#add-procedure-btn',
            function(e) {
                e.preventDefault();

                $('#new-procedure-cpt').val('');
                $('#add-procedure-modal').modal('show');
            });

        // Event handler for Delete Procedure button
        $('#content-app-heading').on('click',
            '.procedure-remove-sign',
            function(e) {
                e.preventDefault();
                confirmDeleteProcedure($(this));
            });

        $('#card-procedure-edit-modal-container').on('click',
            '.add-procedure-button',
            function(e) {
                e.preventDefault();
                cards.addProcedure(
                    cardId,
                    $('#new-procedure-cpt').val(),
                    function(data) {
                        window.location.reload();
                    },
                    function(data) {
                        alert('An invalid CPT code was entered.');
                    });
            });
        
        $('.select2').select2({
            width: '500px'
        });
    };

    var showAddItemModal = function(itemType) {
        var $newCardItemSelect = $('#new-card-item-id');

        $addItemModal.modal('show');

        $newCardItemSelect.find('option').remove();

        if (availableItems[itemType] == null) {
            item.find(itemType,
                null,
                null,
                function(data) {
                    availableItems[itemType] = data;
                    loadItems(itemType);
                });
        } else {
            loadItems(itemType);
        }
    };

    var loadItems = function (itemType) {
        var $newCardItemSelect = $('#new-card-item-id');

        $newCardItemSelect.find('option').remove();
        $.each(availableItems[itemType],
            function () {
                var $option = $('<option value="' + this.ItemID + '">' + this.ItemDescription + '</option>');
                $newCardItemSelect.append($option);
            });
    };

    var updateNewCardBundles = function(specialtySelect) {
        var specialtyId = $('#specialty').val();

        // Get a list of bundles outside of the context of a particular card.
        bundles.findBySpecialtyId(specialtyId,
            function(bundles) {
                populateUpdateModalBundlesDropdown(bundles);

            });
    };

    var updateImportProcedures = function($importSurgeon) {
        var $importProcedure = $importSurgeon.closest('.card-import-section').find('.import-procedure');
        var importSurgeon = $importSurgeon.val();

        if (importSurgeon == '') {
            populateUpdateModalImportProceduresDropdown([], $importProcedure);
            return;
        }

        // Get a list of bundles outside of the context of a particular card.
        cards.getImportProcedures(importSurgeon,
            function(importProcedures) {
                populateUpdateModalImportProceduresDropdown(importProcedures, $importProcedure);

            });
    };

    var deleteItem = function(e) {
        e.preventDefault();
        var $this = $(this);
        var $editRow = $this.closest('tr.edit-row');
        var itemId = $editRow.data('item-id');

        var proceed = confirm('Delete this item from card?');

        if (!proceed)
            return;

        $editRow.remove();

        cards.deleteCardItem(cardId, itemId, function(data) {
            // no action needed
        });
    };

    var addProcedureGroup = function (e) {
        e.preventDefault();

        $('#add-procedure-group-pnl').children().first().clone().appendTo('#procedure-group-pnl');
        $('#procedure-group-pnl').find('.card-category').select2({ width: '500px' });
    };

    var removeProcedureGroup = function (e) {
        e.preventDefault();

        $(this).closest('div.row').remove();
    };

    /**
     * Allow users to edit a card item.
     * @param {object} e
     */
    var showEditItem = function(e) {
        e.preventDefault();
        var $this = $(this);
        var $readRow = $this.parent().parent();
        var $editRow = $readRow.next();
        var itemId = $editRow.data('item-id');
        $readRow.addClass('hidden');
        $editRow
            .removeClass('hidden')

            // Save Item button clicked
            .on('click', '.item-save', function(e) {

                // Update the user interface
                e.preventDefault();
                $editRow.addClass('hidden');
                $readRow.removeClass('hidden');

                // Persist the changes to the database.
                var openQuantity = $editRow.find('.item-edit-open').val();
                var holdQuantity = $editRow.find('.item-edit-hold').val();
                cards.updateQuantity(cardId, itemId, openQuantity, holdQuantity, function(data) {
                    $readRow.find('.read-qty-open').text(openQuantity);
                    $readRow.find('.read-qty-hold').text(holdQuantity);
                });
            })

            // Discard Edits button clicked
            .on('click', '.item-cancel', function(e) {
                e.preventDefault();
                $editRow.addClass('hidden');
                $readRow.removeClass('hidden');
            });
    };

    var confirmDeleteProcedure = function(deleteButton) {
        var deleteConfirm = confirm('Delete selected procedure?');

        if (!deleteConfirm)
            return;

        var procedureId = deleteButton.data('procedure-id');

        cards.deleteProcedure(cardId, procedureId, function(data) {
            window.location.reload();
        });
    };

    /**
     * Displays the Select Flow modal
     */
    var showSelectFlowModal = function() {
        $('#select-flow-modal').modal('show');
        flows.find(cardId, function(data) {
            var context = { flows: data, cardId: cardId };
            var compiledListTemplate = hbr.compile(flowListTemplate);
            $('#flow-list-target').html(compiledListTemplate(context));
        });
    };

    /**
     * Displays the Select room setup modal
     */
    var showSelectRoomSetupModal = function () {
        $('#select-room-setup-modal').modal('show');
        room.getSetups(function (data) {
            var context = { roomSetups: data };
            var compiledListTemplate = hbr.compile(roomSetupsListTemplate);
            $('#room-setup-list-target').html(compiledListTemplate(context));
        });
    };

    /**
     * Assigns a flow to this surgery.
     * @param {int} flowId
     */
    var assignFlowToCard = function(flowId) {
        cards.assignFlow(cardId, flowId, function(data) {
            window.location.reload();
        });
    };

    /**
     * Deletes a flow.
     * @param {int} flowId
     */
    var deleteFlow = function (flowId) {
        var proceed = confirm('Delete this flow?');

        if (!proceed)
            return;

        flows.delete(flowId, function (data) {
            $('#select-flow-modal').modal('hide');
        });
    };

    /**
     * Assigns a flow to this surgery.
     * @param {int} roomSetupId id
     */
    var assignRoomSetupToCard = function (roomSetupId) {
        cards.assignRoomSetup(cardId, roomSetupId, function (data) {
            window.location.reload();
        });
    };

    var deleteRoomSetup = function (roomSetupId) {
        var proceed = confirm('Delete this room setup?');

        if (!proceed)
            return;

        room.deleteSetup(roomSetupId, function (data) {
            $('#select-room-setup-modal').modal('hide');
        });
    };

    var addImportSource = function() {
        $('#card-import-procedure-selection').append(_compiledImportSection);
    };

        /**
         * Register event listeners for the Update Card modal.
         */
        var initializeUpdateCardModal = function(data) {
            var compiledUpdateCardTemplate = hbr.compile(updateCardTemplate);
            $('#update-card-modal div.modal-body').html(compiledUpdateCardTemplate(data));

            var $cardName = $('#card-name');
            var $cardCategory = $('#card-category');
            var $bundle = $('#bundle');
            var $specialty = $('#specialty');
            var $surgeon = $('#surgeon');
            var $default = $('#default');

            var importProcedures = new Array();
            $.each($('.card-import-section'), function (idx, section) {
                var $importSurgeon = $(section).find('.import-surgeon');
                var $importProcedure = $(section).find('.import-procedure');

                importProcedures.append({
                    ImportSurgeon: $importSurgeon.val(),
                    ImportProcedure: $importProcedure.val()
                });
            });

            $.each($('select.initializable'),
                function (index, select) {
                    var $select = $(select);
                    $select.val($select.data('original-value'));
                });

            $('.procedure-group-data-pnl').find('.card-category').select2({ width: '500px' });
        
        /**
         * Enable the additional fields only after the user has entered values for cardName and bundle.
         */
        var toggleDisabledFields = function() {
            var additionalFields = [$default];
            if ($cardName.val() == '' && $bundle.val() == 0) {
                $.each(additionalFields, function() { this.prop('disabled', true); });
            } else {
                $.each(additionalFields, function() { this.prop('disabled', false); });
            }
        };

        /**
         * Reloads the page for the specified cardId.
         * @param {int} newCardId new card id
         */
        var reloadPage = function (newCardId) {
            window.setTimeout(function () {
                window.location = '/card.html?cardId=' + newCardId;
            }, 200);
        };

        // Persist changes to the database
        $('#save-card-btn').on('click', function() {

            var cardObject = {
                Description: $cardName.val(),
                CardCategory: $cardCategory.val(),
                BundleID: $bundle.val(),
                DefaultFlag: $default.is(':checked') ? 1 : 0,
                OwnerUserID: $surgeon.val(),
                SpecialtyID: $specialty.val()
            };

            var action = $('#save-card-btn').data('mode');

            // when editing card, don't refresh procedures - other actions, refresh procedures
            if (action != 'edit') {
                cardObject.Procedures = new Array();
                $.each($('.card-import-section'), function (idx, section) {
                    var $importSurgeon = $(section).find('.import-surgeon');
                    var $importProcedure = $(section).find('.import-procedure');

                    cardObject.Procedures.push({
                        ImportSurgeon: $importSurgeon.val(),
                        ImportProcedure: $importProcedure.val()
                    });
                });
            }

            cardObject.CardCategories = new Array();
            $.each($('.procedure-group-data-pnl'), function (idx, dom) {
                var hierarchy = $(dom).find('.card-hierarchy').val();
                var cardCategoryId = $(dom).find('.card-category').val();

                if (cardCategoryId != '') {
                    cardObject.CardCategories.push({
                        HierarchyLevel: hierarchy,
                        CardCategoryID: cardCategoryId
                    });
                }
            });

            var success = $('#update-card-form').valid();

            if (!success)
                return;


            if (cardId != null) {
                cardObject.CardId = cardId;
                cards.update(cardId, cardObject, function(data) {
                    reloadPage(cardId);
                });
            } else {
                cards.save(cardObject, reloadPage);
            }
        });

        toggleDisabledFields();
        $cardName.on('change', toggleDisabledFields);
        $bundle.on('change', toggleDisabledFields);
    };

    var setupEditCardDialog = function() {

        // If a card is loaded, pre-select that bundle.
        if (typeof (loadedCard.CardDescription) != 'undefined')
        {
            $('#card-name').val(loadedCard.CardDescription);

            $('#card-import-procedure-selection').empty();
            addImportSource();

            if (loadedCard.SpecialtyDefaultFlag) {
                $('#default').prop('checked', true);
            } else {
                $('#default').prop('checked', false);
            }

            updateNewCardBundles();
        }
    }

    /**
     * Populate the Bundles dropdown on the Update Card modal with previously-fetched bundles data.
     * @param {Array} bundles
     */
    var populateUpdateModalBundlesDropdown = function(bundles) {
        var $bundle = $('#bundle');

        $bundle.empty();
        $bundle.append('<option>Select One</option >');

        $.each(bundles, function() {
             $bundle.append('<option value="' + this.BundleID + '">' + this.BundleDescription + '</option>');
        });

        if (loadedCard != null) {
            $('#bundle').val(loadedCard.BundleID);
        }
    };

    /**
     * Populate the Specialties dropdown on the Update Card modal with previously-fetched specialties data.
     * @param {Array} specialties
     */
    var populateUpdateModalSpecialtiesDropdown = function(specialties) {
        var $specialty = $('#specialty');
        $.each(specialties, function() {
            $specialty.append('<option value="' + this.SpecialtyID + '">' + this.SpecialtyName + '</option>');
        });
    };
    
    var populateCardCategoriesDropdown = function(cardCategories) {
        var $category = $('.card-category');
        $.each(cardCategories, function() {
            $category.append('<option value="' + this.CardCategoryID + '">' + this.CategoryName + '</option>');
        });
    };

    var populateUpdateModalImportProceduresDropdown = function (importProcedures, $importProcedure) {
        $importProcedure.find('option').remove();
        $importProcedure.append('<option>Select One</option>');

        $.each(importProcedures, function () {
            $importProcedure.append('<option value="' + this.ProcedureDescription + '">' + this.ProcedureDescription + '</option>');
        });
    };

    init();

    // Public API
    return {};
});