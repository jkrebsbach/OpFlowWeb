/**
 * / Common code for Debrief modal popup, used on multiple pages.
 */
define([
        'jquery',
        'opflow/model/debrief',
        'handlebars',
        'text!opflow/view/debrief/debrief-modals.html',
        'text!opflow/view/debrief/surgery-debrief.html'
    ],
    function (
        $,
        debrief,
        hbr,
        debriefModalsTemplate,
        surgeryDebriefTemplate) {

        var surgery;
        var flowSteps;
        var surgeryCommunication;

        /**
        * Initialize the page.
        * @return void
        */
        var init = function () {

            var debriefModals = hbr.compile(debriefModalsTemplate);
            $('#debrief-modal-container').html(debriefModals({}));

            // Event handler for Debrief modal dialog button
            $('#content-app-heading').on('click', '#surgery-debrief-modal-link', function (e) {
                showSurgeryDebriefModal();
            });

            // Event handler for update debrief configuration button
            $('#debrief-modal-container').on('click', 'button.surgery-debrief-update', function (e) {
                updateSurgeryDebrief();
            });

            // Event handler for add item to debrief configuration modal dialog button
            $('#debrief-modal-container').on('click', 'span.icon', function (e) {
                showDebriefInsertModal($(this));
            });

            // Event handler for add item to debrief configuration button
            $('#debrief-modal-container').on('click', 'button.debrief-insert-button', function (e) {
                insertDebriefItem($(this));
            });
        };

        /**
     * Displays the Select Surgery Counts modal
     */
        var showSurgeryDebriefModal = function () {
            $('#surgery-debrief-modal').modal('show');

            renderSurgeryDebriefData();
        };

        var renderSurgeryDebriefData = function() {
            debrief.getDebriefPhrases(surgery.FlowID,
                function (data) {
                    var context = data;

                    context.Surgery = surgery;
                    context.Messaging = surgeryCommunication;

                    var debriefTemplate = hbr.compile(surgeryDebriefTemplate);
                    $('.surgery-debrief-element').html(debriefTemplate(context));

                    $('select.flow-room-setup').val(surgery.RoomSetupID);

                    // role dropdowns
                    $.each(window.APP_ROLES_NAMES, function(index, role) {
                        $('select.debrief-flow-role-select').append($('<option>',
                            {
                                value: role.RoleID,
                                text: role.RoleName
                            }));
                    });

                    // flow step dropdowns
                    $.each(flowSteps, function (index, flowStep) {
                        $('select.debrief-flow-step-select').append($('<option>',
                            {
                                value: flowStep.StepID,
                                text: flowStep.StepDescription
                            }));
                    });

                    // wire up select boxes to their appropriate initial values
                    $.each($('div.category-phases select'), function (index, element) {
                        var select = $(element);
                        var initialValue = select.data('initial-value');
                        if (initialValue != '')
                            select.val(initialValue);
                    });
                });
        }

        /**
         * Commit changes to surgery debrief properties
         */
        var updateSurgeryDebrief = function () {
            var caseNotes = $('#case-notes').val();
            var revisedPhrases = new Array();

            // make sure all active phrases have step & role assigned
            $.each($('div.category-phrase'), function (index, flowPhraseElement) {
                var flowPhrase = $(flowPhraseElement);
                var phraseActive = flowPhrase.find('input').is(':checked');
                var stepId = flowPhrase.find('select.debrief-flow-step-select').val();
                var roleId = flowPhrase.find('select.debrief-flow-role-select').val();
                var comments = flowPhrase.find('input.flow-surgery-comments').val();

                if (phraseActive) {

                    if (stepId === '' || roleId === '') {
                        alert('Must provide step & role for all active phrases');
                        revisedPhrases = null;
                        return false;
                    }
                }
                revisedPhrases.push({
                    SmartPhraseID: flowPhrase.data('smart-phrase'),
                    PhraseActive: phraseActive,
                    FlowStepID: stepId,
                    RoleID: roleId,
                    PhraseComment: comments
                });
            });

            if (revisedPhrases == null)
                return;

            debrief.updateDebrief(surgery.SurgeryID, surgery.FlowID,
                caseNotes, revisedPhrases, function (data) {
                $('#surgery-debrief-modal').modal('hide');
            });
        }

        /*
         * Allow user to provider context for item being added
         */
        var showDebriefInsertModal = function (actionElement) {
            $('#debrief-insert-modal').modal('show');

            var type = actionElement.data('type');
            var categoryId = actionElement.data('category-id');

            var insertAction = 'Add action item for surgery';
            if (actionElement.data('type') === 'phrase') {
                insertAction = 'New smart phrase for category: ' + actionElement.data('section');
            } else
            if (actionElement.data('type') === 'surgeon') {
                insertAction = 'New surgeon note for flow';
            }

            $('.debrief-item-title').val('');

            // preserve data to retrieve later
            $('.debrief-insert-button').data('type', type)
                .data('category-id', categoryId);

            $('#debrief-insert-action').text(insertAction);
        };

        /**
         * Add item to debrief configuration for flow
         */
        var insertDebriefItem = function (actionButton) {
            var itemText = $('.debrief-item-title').val();

            if (itemText == '') {
                alert('Please provide a description');
                return;
            }

            $('#debrief-insert-modal').modal('hide');
            $('#surgery-debrief-modal').modal('hide');

            var type = actionButton.data('type');
            var stepId = $('.debrief-flow-step-select').val();
            var roleId = $('.debrief-flow-role-select').val();

            if (type === 'phrase') {
                var categoryId = actionButton.data('category-id');

                // insert new smart phrase
                debrief.newSmartPhrase(itemText, categoryId, stepId, roleId, function (data) {
                    // refresh surgery debrief modal with new information
                    showSurgeryDebriefModal();
                });
            } else if (type === 'surgeon') {

                // insert new smart phrase
                debrief.newSurgeonNote(itemText, surgery.FlowID, stepId, roleId, function (data) {
                    // refresh surgery debrief modal with new information
                    showSurgeryDebriefModal();
                });
            } else {
            // add action item to surgery
                debrief.newActionItem(surgery.FlowID, itemText, function (data) {
                    // refresh surgery debrief modal with new information
                    showSurgeryDebriefModal();
                });
            }
        }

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

            loadDebriefFlowSteps: function (flowParam) {
                flowSteps = flowParam;
            },

            loadDebriefCommunication: function (communicationParam) {
                surgeryCommunication = communicationParam;
            }
        };

    });