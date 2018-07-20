/**
 * /stepadmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'datepicker',
    'opflow/model/flows',
    'text!opflow/view/stepadmin/app-content-header.html',
    'text!opflow/view/stepadmin/list.html'],
    function ($, hbr, moment, datepicker, flow, template, listTemplate) {

        var types = null;
        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            $('.action-buttons-table').on("click", '#new-step-button', function () {
                showNewStepModal();
            });

            $('#add-step-modal').on("click", '#save-step-button', function () {
                saveNewStep();
            });

            $('#search-list-target').on("click", '.delete-item-button', deleteStep);

            // Event handler to edit steps
            $('#search-list-target').on('click', '.show-edit-item', showEditItem);

            // Asynchronously load and compile the content-app-header template for this page.
            var compiledHeader = hbr.compile(template);
            var context = { opflow: OpFlow };
            $('#content-app-heading').html(compiledHeader(context));

            searchSteps();
        }

        var refreshPage = function () {

            types = [
                {
                    StepNotificationType: 'M',
                    StepNotificationDescription: 'Mobile Alert'
                },
                {
                    StepNotificationType: 'D',
                    StepNotificationDescription: 'Dashboard Only'
                }
            ];

            populateDropdowns();
        }

        /**
         * Allow administrators to edit a step.
         * @param e
         */
        var showEditItem = function (e) {
            e.preventDefault();
            var $this = $(this);
            var $readRow = $this.parent().parent();
            var $editRow = $readRow.next();
            var stepId = $editRow.data('item-id');
            $readRow.addClass('hidden');
            $editRow
                .removeClass('hidden')

                // Save Item button clicked
                .on('click', '.item-save', function (e) {

                    // Update the surgery step interface
                    e.preventDefault();
                    $editRow.addClass('hidden');
                    $readRow.removeClass('hidden');

                    // Persist the changes to the database.
                    var stepName = $editRow.find('.item-edit-step').val();
                    var stepNotification = $editRow.find('.item-edit-step-notification').val();
                    var stepTiming = $editRow.find('.item-edit-step-timing').val();
                    flow.editStep(stepId, stepName, stepNotification, stepTiming, function (data) {
                        searchSteps();
                    });
                })

                // Discard Edits button clicked
                .on('click', '.item-cancel', function (e) {
                    e.preventDefault();
                    $editRow.addClass('hidden');
                    $readRow.removeClass('hidden');
                });
        };

        var deleteStep = function (e) {
            e.preventDefault();
            var deleteButton = $(this);
            var confirmDelete = confirm('Delete this step?');

            if (!confirmDelete)
                return;

            var stepId = deleteButton.data('step-id');

            flow.deleteStep(stepId, function () {
                searchSteps();
            });

        }

        var searchSteps = function () { // List all defined steps

            flow.getSteps(
                function (data) {
                    var context = {
                        Steps: data,
                        Types: types
                    };
                    var compiledListTemplate = hbr.compile(listTemplate);

                    // Insert the compiled app-header-template into the DOM.
                    $('#search-list-target').html(compiledListTemplate(context));

                    refreshPage();
                }
            );
        };

        var populateDropdowns = function () {
            var $typeSelects = $('.type-select');
            var $timingSelects = $('.timing-select');

            $typeSelects.empty();
            $typeSelects.append($('<option value=""></option'));
            $.each(types, function (i, type) {
                $typeSelects.append($('<option>',
                    {
                        value: type.StepNotificationType,
                        text: type.StepNotificationDescription
                    }));
            });

            $.each($typeSelects, function (i, typeSelect) {
                var originalValue = $(typeSelect).data('original-value');
                if (originalValue != null) {
                    $(typeSelect).val(originalValue.toString());
                }
            });

            $.each($timingSelects, function (i, timingSelect) {
                var originalValue = $(timingSelect).data('original-value');
                if (originalValue != null) {
                    $(timingSelect).val(originalValue.toString());
                }
            });
        };

        var showNewStepModal = function () {
            $('#new-step-description').val('');
            $('#new-step-type').val('');
            
            $('#add-step-modal').modal('show');
        };

        var saveNewStep = function () {
            var stepDescription = $('#new-step-description').val();
            var stepType = $('#new-step-type').val();
            var stepTiming = $('#new-step-timing').val();
            
            flow.createStep(stepDescription, stepType, stepTiming, function (data) {
                $('#add-step-modal').modal('hide');

                // refresh step table as appropriate
                searchSteps();
            });
        }

        // Initialize the page.
        init();

        // Public API
        return {};
    });