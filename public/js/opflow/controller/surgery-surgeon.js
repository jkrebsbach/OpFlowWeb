/**
 * / Common code for Dialog to add surgeons to surgery
 */
define([
    'jquery',
    'handlebars',
    'opflow/model/users',
    'text!opflow/view/partials/surgery-surgeon-modals.html'
],
    function (
        $,
        hbr,
        users,
        surgerySurgeonModalsTemplate) {

        var surgery;

        /**
       * Initialize the page.
       * @return void
       */
        var init = function () {

            // Load dropdown with all surgeons
            users.searchUsers(null, 1, function (data) {
                var context = data;

                var surgeonEditModalTemplate = hbr.compile(surgerySurgeonModalsTemplate);
                $('#surgery-surgeon-edit-modal-container').html(surgeonEditModalTemplate(context));
            });

            // Event handler for Add Surgeon Button
            $('#content-app-heading').on('click', '.surgeon-add-sign', function (e) {
                showAddSurgeonModal();
            });

            $('#surgery-surgeon-edit-modal-container').on('click', '.add-surgeon-button', function (e) {
                addSurgerySurgeon();
            });

            $('#content-app-heading').on('click', '.surgeon-remove-sign', function (e) {
                deleteSurgerySurgeon($(this));
            });

        };

        // Initialize the page.
        init();

        /**
    * Displays the Add procedure modal
    */
        var showAddSurgeonModal = function () {
            $('#new-surgeon-select').val('');

            $('#add-surgeon-modal').modal('show');
        };

        /**
         * Update room / start time properties for a surgery
         */
        var addSurgerySurgeon = function () {
            var surgeonId = $('#new-surgeon-select').val();

            surgery.addUser(surgery.SurgeryID, surgeonId, function (data) {
                window.location.reload();
            });
        };

        /**
         * Remove procedure from surgery
         */
        var deleteSurgerySurgeon = function (button) {
            var deletion = confirm('Remove surgeon from surgery?');

            if (!deletion)
                return;

            var userId = button.data('user-id');
            surgery.removeUser(surgery.SurgeryID, userId, function (data) {
                window.location.reload();
            });
        };


        return {
            loadSurgeonEditSurgery: function (surgeryParam) {
                surgery = surgeryParam;
            }
        };
    });
