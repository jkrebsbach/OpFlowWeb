/**
 * /cards.html page.
 */
define([
    'jquery',
    'opflow/model/cards',
    'opflow/model/bundles',
    'opflow/model/flows',
    'opflow/model/item',
    'opflow/model/users',
    'opflow/model/specialty',
    'handlebars',
    'text!opflow/view/card/app-content-header.html',
    'text!opflow/view/card/tabs.html',
    'text!opflow/view/flow-list/app-content-header.html',
    'text!opflow/view/flow-list/list.html',
    'opflow/controller/flow-partial',
    'opflow/controller/debrief'
], function(
    $,
    cards,
    bundles,
    flows,
    item,
    users,
    specialties,
    hbr,
    headerTemplate,
    tabsTemplate,
    flowHeaderTemplate,
    flowListTemplate,
    flowPartial,
    debriefController
    ) {

    /**
     * Set the default cardId.
     * @type {Number}
     */
    var cardId = null;

    var availableItems = {
        equipment: [],
        instruments: [],
        supplies: [],
        medications: []
    };

    var $addItemModal = $('#add-item-modal');

    var loadedCard = {};

    /**
     * Default flow id
     * @type {Number}
     */
    var flowId = 0;

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        initializeUpdateCardModal();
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
        var compiledCardTemplateContext = {items: []};

        if (cardId == null) {
            // If the request is for a new card, display a blank page.
            $('#tabs-target').html(compiledCardTemplate(compiledCardTemplateContext));

            // Display the modal allowing users to enter new card data.
            $('#update-card-modal').modal('show');

        } else {

            // Fetch available card items from the API
            item.find('equipment', null, null, function(data) { availableItems.equipment = data; });
            item.find('instrument', null, null, function(data) { availableItems.instruments = data; });
            item.find('supply', null, null, function(data) { availableItems.supplies = data; });
            item.find('medication', null, null, function(data) { availableItems.medication= data; });

            // Fetch a list of available users
            users.searchUsers(null, null, function(data) {
                var $userIdSelect = $('#new-user-id');
                $.each(data, function() {
                    var $option = $('<option value="' + this.UserID + '">' + this.LastName + ', ' + this.FirstName + '</option>');
                    $userIdSelect.append($option);
                });
            });

            // If the request is for an existing card, fetch card data
            cards.getCardItems(cardId, function(data) {
                compiledCardTemplateContext.items = data;

                // TODO: Refactor the page to do only a single cards.getDetails call.
                cards.getDetails(cardId, function(details) {
                    compiledCardTemplateContext.surgeryAdditionalItems = details.SurgeryAdditionalItems;
                    $('#tabs-target').html(compiledCardTemplate(compiledCardTemplateContext));
                });
            });

            cards.get(cardId, function(cardData) {

                loadedCard = cardData[0];


                flowId = cardData[0].TemplateFlowID;
                cards.getUsers(cardId, 1, function(cardUsers) {

                    bundles.findBySpecialtyId(loadedCard.SpecialtyID, function(bundles) {
                        compiledHeaderTemplateContext = {
                            cardData: cardData[0],
                            cardUsers: cardUsers,
                            bundles: bundles,
                            opflow: OpFlow
                        };

                        compiledHeaderTemplateContext.bundles = bundles;

                        
                        // Fetch flow data
                        if (flowId != null && flowId != 0) {
                            flowPartial.setFlowId(flowId);
                            flowPartial.refreshPage();

                            // TODO: Refactor so that an API call to get flow data is done only once.
                            flows.get(flowId, function(data) {
                                debriefController.setFlowOnly(true);
                                debriefController.loadFlow(data);
                                debriefController.assignRefreshCommand(function() {
                                    window.location.href = window.location.href;
                                });
                            });
                        }

                        // TODO: Use a single call to cards.getDetails instead of two calls.
                        cards.getDetails(cardId, function(data) {
                            compiledHeaderTemplateContext.cardProcedures = data.CardProcedures;

                            // TODO: Include Specialty Description with card details
                            var specialtyId = compiledHeaderTemplateContext.cardData.SpecialtyID;
                            compiledHeaderTemplateContext.SpecialtyName = '';
                            specialties.get(function(data) {

                                for (var i =0; i < data.length; i++) {
                                    if (specialtyId == data[i].SpecialtyID) {
                                        compiledHeaderTemplateContext.SpecialtyName = data[i].SpecialtyName;
                                        break;
                                    }
                                }
                                // Insert the compiled app-header-template into the DOM.
                                $('#content-app-heading').html(compiledHeaderTemplate(compiledHeaderTemplateContext));

                            });
                        });


                    });
                });
            });
        }


        specialties.get(function (specialties) {
            populateUpdateModalSpecialtiesDropdown(specialties);
        });

        // Event handler for Select Flow modal
        $tabsTarget.on('click', '#select-flow-modal-link', function(e) {
            showSelectFlowModal();
        });

        // Event handler to edit card items
        $tabsTarget.on('click', '.show-edit-item', showEditItem);

        // Event handler for Select Flow button
        $('#select-flow-modal').on('click', '.select-flow-button', function(e) {
            assignFlowToCard($(this).data('flow-id'));
        });

        $('#content-app-heading').on('click', '#update-card-btn', function(e) {
            e.preventDefault();
            $('#update-card-modal').modal('show');
        });

        $('#specialty').on('change', function (e) {
            updateNewCardBundles($(this));
        });

        // Event handler for Add Item buttons
        $tabsTarget.on('click', '.new-item-btn', function(e) {
            e.preventDefault();
            showAddItemModal($(this).data('item-type'));
        });

        // Event handler for Save New Item button
        $('#add-item-btn').on('click', function(e) {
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

        // Event handler for Add Surgeon button
        $('#content-app-heading').on('click', '#add-surgeon-btn', function(e) {
            e.preventDefault();
            $('#add-surgeon-modal').modal('show');
        });

        $('#save-surgeon-btn').on('click', function(e) {
            cards.addUser(cardId, $('#new-user-id').val(), function(data) {
                window.location.reload();
            });
        });

        // Event handler for Add Procedure button
        $('#content-app-heading').on('click', '#add-procedure-btn', function(e) {
            e.preventDefault();
            $('#add-procedure-modal').modal('show');
        });

        $('#save-procedure-btn').on('click', function(e) {
            cards.addProcedure(
                cardId,
                $('#new-procedure').val(),
                function(data) {
                    window.location.reload();
                },
                function(data) {
                    alert('An invalid CPT code was entered.');
                });
        });
    };

    var showAddItemModal = function(itemType) {
        var $newCardItemSelect = $('#new-card-item-id');
        $newCardItemSelect.find('option').remove();
        $.each(availableItems[itemType], function() {
            var $option = $('<option value="' + this.ItemID + '">' + this.ItemDescription + '</option>');
            $newCardItemSelect.append($option);
        });
        $addItemModal.modal('show');
    };

    var updateNewCardBundles = function(specialtySelect) {
        var specialtyId = $('#specialty').val();

        // Get a list of bundles outside of the context of a particular card.
        bundles.findBySpecialtyId(specialtyId, function (bundles) {
            populateUpdateModalBundlesDropdown(bundles);

        });
    }

    /**
     * Allow users to edit a card item.
     * @param e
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

    /**
     * Displays the Select Flow modal
     */
    var showSelectFlowModal = function() {
        $('#select-flow-modal').modal('show');
        flows.find(cardId, function(data) {

//            var compiledHeaderTemplate = hbr.compile(flowHeaderTemplate);
//            $('#flow-list-app-header-target').html(compiledHeaderTemplate);
            var context = { flows: data, cardId: cardId };
            var compiledListTemplate = hbr.compile(flowListTemplate);
            $('#flow-list-target').html(compiledListTemplate(context));
        });
    };

    /**
     * Assigns a flow to this surgery.
     * @param flowId
     */
    var assignFlowToCard = function(flowId) {
        cards.assignFlow(cardId, flowId, function(data) {
            window.location.reload();
        });
    };

    /**
     * Register event listeners for the Update Card modal.
     */
    var initializeUpdateCardModal = function() {

        var $cardName = $('#card-name');
        var $bundle = $('#bundle');
        var $specialty = $('#specialty');
        var $default = $('#default');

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

        // Persist changes to the database
        $('#save-card-btn').on('click', function() {

            var cardObject = {
                Description: $cardName.val(),
                BundleID: $bundle.val(),
                DefaultFlag: $default.is(':checked') ? 1 : 0,
                OwnerUserID: OpFlow.AuthorizedUser.UserID,
                SpecialtyID: $specialty.val()
            };

            /**
             * Reloads the page for the specified cardId.
             * @param newCardId
             */
            var reloadPage = function(newCardId) {
                window.setTimeout(function() {
                    window.location = '/card.html?cardId=' + newCardId;
                }, 200);
            };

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

    /**
     * Populate the Bundles dropdown on the Update Card modal with previously-fetched bundles data.
     * @param bundles
     */
    var populateUpdateModalBundlesDropdown = function(bundles) {
        var $bundle = $('#bundle');

        $bundle.empty();
        $bundle.append('<option>Select One</option >');

        $.each(bundles, function() {
             $bundle.append('<option value="' + this.BundleID + '">' + this.BundleDescription + '</option>');
        });

        // If a card is loaded, pre-select that bundle.
        if (
            typeof(loadedCard.CardDescription) != 'undefined'   &&
            typeof(loadedCard.BundleID) != 'undefined' &&
            typeof(loadedCard.SpecialtyDefaultFlag != 'undefined')
        ) {
            $('#card-name').val(loadedCard.CardDescription);
            $('#bundle').val(loadedCard.BundleID);
            if (loadedCard.SpecialtyDefaultFlag) {
                $('#default').prop('checked', true);
            } else {
                $('#default').prop('checked', false);
            }
        }
    };

    /**
     * Populate the Specialties dropdown on the Update Card modal with previously-fetched specialties data.
     * @param specialties
     */
    var populateUpdateModalSpecialtiesDropdown = function(specialties) {
        var $specialty = $('#specialty');
        $.each(specialties, function() {
            $specialty.append('<option value="' + this.SpecialtyID + '">' + this.SpecialtyName + '</option>');
        });
    };

    // Initialize the page.  Wait until after the global.js scripts have all ran, because those scripts are
    // what populate the OpFlow.AuthorizedUser global.
    window.setTimeout(init, 2000);

    // Public API
    return {};
});