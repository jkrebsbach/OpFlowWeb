/**
 * / Common code for Edit Surgery Procedure
 */
define([
        'jquery',
        'handlebars',
        'text!opflow/view/partials/surgery-procedure-modals.html'
    ],
    function(
        $,
        hbr,
        surgeryProcedureModalsTemplate) {

        var surgery;

        /**
       * Initialize the page.
       * @return void
       */
        var init = function () {
            var procedureEditModalTemplate = hbr.compile(surgeryProcedureModalsTemplate);
            $('#surgery-procedure-edit-modal-container').html(procedureEditModalTemplate({}));


            // Event handler for Add Procedure Button
            $('#content-app-heading').on('click', '.procedure-add-sign', function (e) {
                showAddProcedureModal();
            });

            $('#add-procedure-modal').on('click', '.add-procedure-button', function (e) {
                addSurgeryProcedure();
            });

            $('#content-app-heading').on('click', '.switch-procedure-active', function (e) {
                updateSurgeryProcedure($(this));
            });

            $('#content-app-heading').on('click', '.procedure-remove-sign', function (e) {
                deleteSurgeryProcedure($(this));
            });

        };

        // Initialize the page.
        init();

        /**
    * Displays the Add procedure modal
    */
        var showAddProcedureModal = function () {
            $('#new-procedure-cpt').val('');

            $('#add-procedure-modal').modal('show');
        };

        /**
         * Update room / start time properties for a surgery
         */
        var addSurgeryProcedure = function () {
            var cptCode = $('#new-procedure-cpt').val();

            if (cptCode == '' || cptCode.length < 5) {
                alert('Please provide a valid CPT code');
                return;
            }

            surgery.addSurgeryProcedure(surgery.SurgeryID, cptCode, function (data) {
                window.location.reload();
            });
        };

        /**
         * Update surgery procedure attributes
         */
        var updateSurgeryProcedure = function (procedureSwitch) {
            var isPerformed = procedureSwitch.is(':checked');
            var cptCode = procedureSwitch.data('cpt-code');


            surgery.updateSurgeryProcedure(surgery.SurgeryID, cptCode, isPerformed, function (data) {
                // No action needed
            });
        };

        /**
         * Remove procedure from surgery
         */
        var deleteSurgeryProcedure = function (button) {
            var cptCount = $('#flow-procedure-list tr.surgery-procedure').length;

            if (cptCount <= 1) {
                alert('Surgery only has one CPT assigned.  Cannot delete CPT.');
                return;
            }


            var deletion = confirm('Remove CPT from procedure?');

            if (deletion) {
                var cptCode = button.data('cpt-code');

                surgery.deleteSurgeryProcedure(surgery.SurgeryID, cptCode, function (data) {
                    // Refresh screen (and header)
                    window.location.reload();
                });
                
            }
        };


        return {
            loadProcedureEditSurgery: function (surgeryParam) {
                surgery = surgeryParam;
            }
        };
	});
