/**
 * / Common code for Debrief modal popup, used on multiple pages.
 */
define([
        'jquery',
        'opflow/model/debrief',
        'opflow/model/flows',
        'handlebars',
        'text!opflow/view/debrief/debrief-modals.html',
        'text!opflow/view/debrief/surgery-debrief.html',
        'select2'
    ],
    function (
        $,
        debrief,
        flows,
        hbr,
        debriefModalsTemplate,
        surgeryDebriefTemplate,
        select2) {

        var surgery;
        var flow;
        var smartPhrases;
        var refreshCommand;
        var flowOnly = false;

        /**
        * Initialize the page.
        * @return void
        */
        var init = function () {

            $('.select2Theme').select2({ width: '300px' });

            var debriefModals = hbr.compile(debriefModalsTemplate);
            $('#debrief-modal-container').html(debriefModals({}));

            // Event handler for Debrief modal dialog button
            $('.content-wrapper').on('click', '#surgery-debrief-modal-link', function (e) {
                showSurgeryDebriefModal();
            });

            // Event handler for Debrief modal dialog button
            $('.content-wrapper').on('click', '#edit-flow-modal-link', function (e) {
                showSurgeryDebriefModal();
            });

            // Event handler for update debrief configuration button
            $('#debrief-modal-container').on('click', 'button.add-custom-phrase', function (e) {
                updateSurgeryDebrief($(this));
            });

            // Event handler for add item to debrief configuration modal dialog button
            $('#debrief-modal-container').on('click', 'span.debrief-append-button', function (e) {
                showDebriefInsertModal($(this));
            });

            $('#debrief-modal-container').on('click', '.phrase-insert-button', function(e) {
                selectSmartPhraseStep($(this));
            });

            // Event handler for rotate image button
            $('#debrief-modal-container').on('click', '.rotate-image-button', function (e) {
                rotateImage($(this));
            });
            // Event handler for delete phrase button
            $('#debrief-modal-container').on('click', '.delete-phrase-button', function (e) {
                showDeletePhraseModal($(this));
            });

            // Event handler for edit phrase button
            $('#debrief-modal-container').on('click', '.edit-phrase-attributes-button', function (e) {
                showEditPhraseAttributes($(this));
            });

            // Event handler for edit phrase button
            $('#debrief-modal-container').on('click', '.item-save', function (e) {
                updatePhraseAttributes($(this));
            });

            // Event handler for edit phrase button
            $('#debrief-modal-container').on('click', '.item-cancel', function (e) {
                cancelEditPhraseAttributes($(this));
            });

            // Event handler for edit phrase button
            $('#debrief-modal-container').on('click', '.edit-phrase-button', function (e) {
                showEditPhraseModal($(this));
            });

            // Event handler for add item to debrief configuration button
            $('#debrief-modal-container').on('click', 'button.debrief-insert-button', function (e) {
                insertDebriefItem($(this));
            });

            // Event handler for add item to debrief configuration button
            $('#debrief-modal-container').on('click', 'button.debrief-update-button', function (e) {
                updateDebriefItem($(this));
            });

            // Event handler for add item to debrief configuration button
            $('#debrief-modal-container').on('click', 'input.smart-phrase-filter', function (e) {
                updateSmartPhraseFilter($(this).data('category'));
            });

            // Event handler for smart phrase category filter change
            $('#debrief-modal-container').on('change', 'select.select-smart-phrase-category', function (e) {
                updateSmartPhraseFilter($(this).data('category'));
            });

            // Event handler for add smart phrase category 
            $('#debrief-modal-container').on('change', 'select.select-smart-phrase', function (e) {
                selectSmartPhrase($(this));
            });

            // Event handler for add smart phrase category 
            $('#debrief-modal-container').on('click', '.case-notes-btn', function (e) {
                saveCaseNotes($(this));
            });

            // Prevent users from clicking on disabled tabs.
            $(".nav-tabs a[data-toggle=tab]").on("click", function(e) {
                if ($(this).hasClass("disabled")) {
                    e.preventDefault();
                    return false;
                }
            });
        };

        /**
         * Displays the Select Surgery Counts modal
         */
        var showSurgeryDebriefModal = function () {
            $('#surgery-debrief-modal').modal('show');

            if (surgery != null) {
                renderSurgeryDebriefData();
            } else if (flow != null) {
                renderFlowData();
            }
        };

        var debriefUpdateSuccess = function() {
            showSurgeryDebriefModal();

            if (refreshCommand != null)
                refreshCommand();
        };

        var _render = function(flowId, surgeryId, cardDescription, flowDescription, roomSetupDescription) {
            debrief.getDebriefPhrases(flowId, surgeryId,
                function (data) {
                    var context = data;
                    context.notFlowOnly = !flowOnly;        // Because handlebars.

                    context.Surgery = surgery;
                    flow = context.Flow;
                    smartPhrases = context.SmartPhrases;

                    var selectedTab = $('.surgery-debrief-element li.active');
                    var activeTabName = '';
                    if (selectedTab.length == 0) {
                        activeTabName = (flowOnly ? 'flowInstructions' : 'debrief');
                    } else {
                        activeTabName = selectedTab.data('tab-name');
                    }

                    context.activeTab = {};
                    context.activeTab[activeTabName] = true;

                    $('#debrief-modal-card-description').text(cardDescription);
                    $('#debrief-modal-flow-description').text(flowDescription);
                    $('#debrief-modal-room-setup').text(roomSetupDescription);

                    var debriefTemplate = hbr.compile(surgeryDebriefTemplate);
                    $('.surgery-debrief-element').html(debriefTemplate(context));

                    $('.surgery-debrief-element .edit-control').hide();

                    var flowImages = $('.flow-image');
                    var surgeryImages = $('.surgery-image');

                    $.each(flowImages, function (index, flowImage) {
                        var flowImageId = $(flowImage).data('id');
                        flows.getFlowImage(flow.FlowID, flowImageId, function (data) {
                            $(flowImage).attr('src', data.DocumentBytes);
                        });
                    });

                    $.each(surgeryImages, function (index, surgeryImage) {
                        var surgeryImageId = $(surgeryImage).data('id');
                        debrief.getSurgeryImage(surgery.SurgeryID, surgeryImageId, function (data) {
                            $(surgeryImage).attr('src', data.DocumentBytes);
                        });
                    });

                    // hack to make select2 width correct
                    $('a[data-toggle="tab"]').on('shown.bs.tab', function (e) {
                        $('select:not(.select2-hidden-accessible,:hidden)').select2();
                    });

                    $('.select-smart-phrase:not(:hidden)').select2();

                    if (typeof(surgery) != 'undefined') {
                        $('select.flow-room-setup').val(surgery.RoomSetupID);
                    }

                    // Cannot modify flow phrases through the associated surgery debrief screen
                    $('.dashboard-debrief .flow-phrase-edit').hide();

                    $('select.debrief-flow-role-select').empty();
                    $('select.debrief-flow-step-select').empty();
                    $('select.debrief-phrase-category-select').empty();

                    // category dropdowns
                    $.each(data.PhraseCategories, function (index, category) {
                        $('select.debrief-phrase-category-select').append($('<option>',
                            {
                                value: category.CategoryID,
                                text: category.CategoryName
                            }));
                    });

                    // role dropdowns
                    $.each(window.APP_ROLES_NAMES, function(index, role) {
                        $('select.debrief-flow-role-select').append($('<option>',
                            {
                                value: role.RoleID,
                                text: role.RoleName
                            }));
                    });

                    // flow step dropdowns
                    $.each(data.FlowSteps, function (index, flowStep) {
                        $('select.debrief-flow-step-select').append($('<option>',
                            {
                                value: flowStep.StepID,
                                text: flowStep.StepDescription
                            }));
                    });

                    // wire up select boxes to their appropriate initial values
                    $.each($('div.category-phrases select, div.flow-image-container select'), function (index, element) {
                        var select = $(element);
                        var initialValue = select.data('initial-value');
                        if (initialValue != '')
                            select.val(initialValue);
                    });

                    updateSmartPhraseFilter($('input.smart-phrase-filter').is(':checked'));
                });
        };

        var renderSurgeryDebriefData = function () {
            if (surgery.FlowID == null) {
                $('.surgery-debrief-element').html('No flow selected for surgery');
                return;
            }
            _render(surgery.FlowID, surgery.SurgeryID, surgery.CardDescription, surgery.FlowDescription, surgery.RoomSetupDescription);
        };

        /**
         * Renders the modal outside of the context of a surgery.
         * @return void
         */
        var renderFlowData = function() {
            _render(flow.FlowID, null, flow.CardDescription, flow.FlowDescription, 'N/A');
        };

        var rotateImage = function(rotateButton) {
            var confirmRotate = confirm('Rotate selected image?');

            if (!confirmRotate)
                return;

            var type = rotateButton.data('type');
            var itemId = rotateButton.data('id');
            var direction = rotateButton.data('direction');

            if (type == 'flow') {
                debrief.rotateFlowImage(itemId,
                    flow.FlowID,
                    direction,
                    function() {
                        window.location.reload();
                    });
            } else {
                debrief.rotateSurgeryImage(itemId,
                    surgery.SurgeryID,
                    direction,
                    function() {
                        window.location.reload();
                    });
            }
        };

        var showDeletePhraseModal = function(actionElement) {
            var deleteAction = '';
            var element = actionElement.closest('div.action-element');

            var type = element.data('type');
            var comment = $.trim(element.find('.phrase-text').text());

            if (type === 'phrase') {
                deleteAction = 'Delete smart phrase - ' + comment + '?';
            } if (type === 'flow') {
                deleteAction = 'Delete flow instruction - ' + comment + '?';
            } if (type === 'surgery') {
                deleteAction = 'Delete case instruction - ' + comment + '?';
            } else if (type === 'surgeon') {
                deleteAction = 'Delete surgeon note - ' + comment + '?';
            } else if (type === 'flow-image') {
                deleteAction = 'Delete flow image?';
            } else if (type === 'case-image') {
                deleteAction = 'Delete case image?';
            } else if (type === 'action-item') {
                deleteAction = 'Delete action item?';
            }

            var deleteConfirm = confirm(deleteAction);

            if (!deleteConfirm)
                return;

            var phraseId = element.data('id');

            if (type === 'phrase') {
                debrief.deleteSmartPhrase(phraseId, debriefUpdateSuccess);
            } else if (type === 'flow') {
                debrief.deleteFlowPhrase(flow.FlowID, phraseId, debriefUpdateSuccess);
            } else if (type === 'surgery') {
                debrief.deleteSurgeryPhrase(surgery.SurgeryID, phraseId, debriefUpdateSuccess);
            } else if (type == 'flow-image') {
                debrief.deleteFlowImage(phraseId, flow.FlowID, debriefUpdateSuccess);
            } else if (type == 'case-image') {
                debrief.deleteSurgeryImage(phraseId, surgery.SurgeryID, debriefUpdateSuccess);
            } else if (type == 'surgeon') {
                debrief.deleteSurgeonNote(phraseId, debriefUpdateSuccess);
            } else if (type == 'action-item') {
                debrief.deleteActionItem(phraseId, debriefUpdateSuccess);
            }
        };

        var showEditPhraseAttributes = function(actionElement) {
            var currentItem = actionElement.closest('div.row');

            currentItem.find('.view-control').hide();
            currentItem.find('.edit-control').show();
        };

        var cancelEditPhraseAttributes = function (actionElement) {
            var currentItem = actionElement.closest('div.row');

            currentItem.find('.view-control').show();
            currentItem.find('.edit-control').hide();
        };

        var updatePhraseAttributes = function(actionElement) {
            var currentItem = actionElement.closest('div.row');

            var itemType = currentItem.data('type');
            var itemId = currentItem.data('id');
            var stepId = currentItem.find('select.debrief-flow-step-select').val();
            var roleId = currentItem.find('select.debrief-flow-role-select').val();
            var comments = currentItem.find('input.flow-surgery-comments').val();



            currentItem.find('.phrase-comment').text(currentItem.find('.flow-surgery-comments').val());
            currentItem.find('.flow-step').text(currentItem.find('.debrief-flow-step-select option:selected').text());
            currentItem.find('.role-name').text(currentItem.find('.debrief-flow-role-select option:selected').text());

            currentItem.find('.edit-control').hide();
            currentItem.find('.view-control').show();

            if (itemType == 'flow')
                debrief.updateFlowPhrase(flow.FlowID, itemId, comments, stepId, roleId, function() {});
            if (itemType == 'surgery') {
                var debriefPhrase = $('.category-phrase[data-id=' + itemId + ']');
                debriefPhrase.find('.phrase-comment').html(comments);

                debrief.updateSurgeryPhrase(surgery.SurgeryID, itemId, comments, stepId, roleId, function () { });
            }
            else if (itemType == 'surgeon')
                debrief.updateSurgeonNote(itemId, comments, stepId, roleId, function () { });
            else if (itemType == 'flow-image')
                debrief.updateFlowImage(itemId, comments, stepId, roleId, function () { });
            else if (itemType == 'case-image')
                debrief.updateSurgeryImage(itemId, comments, stepId, roleId, function () { });
        };

        var showEditPhraseModal = function(actionElement) {
            $('#debrief-insert-modal').modal('show');

            var type = actionElement.data('type');
            var id = actionElement.data('id');
            $('.insert-phrase-filters').hide();
            var comment = $.trim(actionElement.prevAll('.phrase-comment').text());
            var insertAction = '';
            if (type === 'phrase') {
                insertAction = 'Edit smart phrase: ';
            } else if (type === 'surgeon') {
                insertAction = 'Edit surgeon note: ';
            }

            $('.debrief-insert-button').hide();
            $('.debrief-update-button').show();
            $('.insert-image-file').hide();

            $('.debrief-item-title').val(comment);

            // preserve data to retrieve later
            $('.debrief-update-button').data('type', type)
                .data('id', id);

            $('#debrief-insert-action').text(insertAction);
        };

        /**
         * Commit changes to surgery debrief properties
         */
        var updateSurgeryDebrief = function(button) {

            // error condition
            if (surgery == null)
                return;

            button.removeClass('add-custom-phrase')
                .removeClass('btn-success')
                .html('Added');

            var flowPhrase = button.closest('.category-phrase');

            var stepSelect = flowPhrase.find('select.debrief-flow-step-select');
            var roleSelect = flowPhrase.find('select.debrief-flow-role-select');

            var surgeryPhraseId = button.data('id');
            var stepId = stepSelect.hide().val();
            var roleId = roleSelect.hide().val();

            flowPhrase.find('div.step-select-div').html(
                stepSelect.find('option:selected').text());
            flowPhrase.find('div.role-select-div').html(
                roleSelect.find('option:selected').text());


            debrief.updateDebrief(surgeryPhraseId,
                stepId,
                roleId,
                function(data) {});
        };

        /*
         * Allow user to provide context for item being added
         */
        var showDebriefInsertModal = function (actionElement) {
            $('#debrief-insert-modal').modal('show');

            var type = actionElement.data('type');

            var insertAction = 'Add action item for surgery';

            $('.debrief-insert-button').show();
            $('.debrief-update-button').hide();

            $('.insert-phrase-filters').show();
            $('.insert-image-file').hide();
            $('.insert-phrase-category').hide();
            if (type === 'flow-phrase' || type === 'surgery-phrase') {
                insertAction = 'New smart phrase';
                $('.insert-phrase-category').show();
            } else if (type === 'surgeon') {
                insertAction = 'New surgeon note for flow';
            } else if (type === 'flow-image') {
                insertAction = 'New flow image';
                $('.insert-image-file').show();
            } else if (type === 'case-image') {
                insertAction = 'New case image';
                $('.insert-image-file').show();
            } else {
                $('.insert-phrase-filters').hide();
            }

            $('.debrief-item-title').val('');
            $("#import-file-source").val('');

            // preserve data to retrieve later
            $('.debrief-insert-button').data('type', type);

            $('#debrief-insert-action').text(insertAction);
        };

        /**
         * Add item to debrief configuration for flow
         */
        var insertDebriefItem = function (actionButton) {
            var itemText = $('.debrief-item-title').val();
            var type = actionButton.data('type');

            if (itemText == '') {
                alert('Please provide a description');
                return;
            }

            var fileSource = $('#import-file-source')[0];

            if ((type == 'flow-image' || type == 'case-image') && fileSource.files.length == 0) {
                alert('Please select an image to attach');
                return;
            }

            $('#debrief-insert-modal').modal('hide');
            $('#surgery-debrief-modal').modal('hide');

            var stepId = $('.new-item-step').val();
            var roleId = $('.new-item-role').val();
            var categoryId = $('.new-item-category').val();

            if (type === 'flow-phrase') {
                // insert new smart phrase
                debrief.newFlowSmartPhrase(itemText,
                    categoryId,
                    flow.OwnerUserID,
                    stepId,
                    roleId,
                    flow.FlowID,
                    debriefUpdateSuccess);
            } else if (type === 'surgery-phrase') {
                // insert new smart phrase
                debrief.newSurgerySmartPhrase(itemText,
                    categoryId,
                    flow.OwnerUserID,
                    stepId,
                    roleId,
                    surgery.SurgeryID,
                    debriefUpdateSuccess);
            } else if (type === 'surgeon') {

                // insert new smart phrase
                debrief.newSurgeonNote(itemText,
                    flow.FlowID,
                    stepId,
                    roleId,
                    debriefUpdateSuccess);
            } else if (type === 'flow-image') {

                var file = fileSource.files[0];

                var formData = new FormData();
                formData.append('filename', file, file.name);

                // insert new smart phrase
                debrief.newFlowImage(flow.FlowID,
                    stepId,
                    roleId,
                    itemText,
                    formData,
                    debriefUpdateSuccess);
            } else if (type === 'case-image') {

                var file = fileSource.files[0];

                var formData = new FormData();
                formData.append('filename', file, file.name);

                // insert new smart phrase
                debrief.newSurgeryImage(surgery.SurgeryID,
                    stepId,
                    roleId,
                    itemText,
                    formData,
                    debriefUpdateSuccess);
            } else {
                // add action item to surgery
                debrief.newActionItem(flow.FlowID,
                    itemText,
                    debriefUpdateSuccess);
            }
        };

        /**
         * Update debrief configuration for flow
         */
        var updateDebriefItem = function (actionButton) {
            var itemText = $('.debrief-item-title').val();

            if (itemText == '') {
                alert('Please provide a description');
                return;
            }

            $('#debrief-insert-modal').modal('hide');
            $('#surgery-debrief-modal').modal('hide');

            var type = actionButton.data('type');
            
            if (type === 'phrase') {
                var smartPhraseId = actionButton.data('id');

                // insert new smart phrase
                debrief.editSmartPhrase(smartPhraseId,
                    itemText,
                    null, null, null, null,
                    debriefUpdateSuccess);
            }
        };

        /**
         * Toggle smart phrase filter on selected category
         */
        var updateSmartPhraseFilter = function(phraseType) {
            var specialtyPhrases = $('.smart-phrase-filter[data-category="' + phraseType + '"]').is(':checked');
            var category = $('select.select-smart-phrase-category[data-category="' + phraseType + '"]').val();
            var smartPhrase = $('select.select-smart-phrase[data-category="' + phraseType + '"]');

            var filteredPhrases = new Array();
            filteredPhrases.push({ id: '', text: '' });

            $.each(smartPhrases,
                function(index, smartPhrase) {
                    if ((category == '' || smartPhrase.CategoryID == category) &&
                        (specialtyPhrases || smartPhrase.UserID == flow.OwnerUserID)) {
                        filteredPhrases.push({ id: smartPhrase.SmartPhraseID, text: smartPhrase.Phrase });
                    }
                });

            smartPhrase.html('');
            smartPhrase.select2({ data: filteredPhrases });
        };

        var smartPhraseId = 0;
        var categoryType = null;

        var phraseUpdateFailure = function (data) {
            $('#step-picker-modal').show();
        };

        /**
         * Add smart phrase as selected
         */
        var selectSmartPhraseStep = function (smartPhrase) {
            var stepId = $('.new-phrase-step').val();
            $('#step-picker-modal').hide();

            if (categoryType == 'surgery') {
                debrief.addSurgeryPhrase(surgery.SurgeryID, smartPhraseId, stepId, debriefUpdateSuccess, phraseUpdateFailure);
            } else {
                debrief.addFlowPhrase(flow.FlowID, smartPhraseId, stepId, debriefUpdateSuccess, phraseUpdateFailure);
            }
        };

        /**
         * Add smart phrase as selected
         */
        var saveCaseNotes = function () {
            var caseNotes = $('#case-notes').val();

            debrief.saveCaseNotes(surgery.SurgeryID, caseNotes, function (data) {
                surgery.CaseNotes = caseNotes;
                alert('Saved successfully');
            });
        };

        /**
         * Add smart phrase as selected
         */
        var selectSmartPhrase = function (smartPhrase) {
            smartPhraseId = smartPhrase.val();
            categoryType = smartPhrase.data('category');

            if (smartPhraseId !== '') {
                if (categoryType == 'surgery') {
                    debrief.addSurgeryPhrase(surgery.SurgeryID, smartPhraseId, null, debriefUpdateSuccess, phraseUpdateFailure);
                } else {
                    debrief.addFlowPhrase(flow.FlowID, smartPhraseId, null, debriefUpdateSuccess, phraseUpdateFailure);
                }
            }
        };

        // Initialize the page.
        init();

        // Public API
        return {
            loadSurgeryDebriefData: function (surgeryParam) {
                surgery = surgeryParam;
                renderSurgeryDebriefData();
            },

            loadDebriefSurgery: function (surgeryParam) {
                surgery = surgeryParam;
            },

            loadFlow: function(flowParam) {
                flow = flowParam;
            },

            assignRefreshCommand: function (refreshCommandParam) {
                refreshCommand = refreshCommandParam;
            },

            setFlowOnly: function(flowOnlyParam) {
                flowOnly = flowOnlyParam;
            }
        };

    });