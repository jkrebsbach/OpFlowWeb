/**
 * /card-list.html page.
 */
define([
    'jquery',
    'handlebars',
    'text!opflow/view/schedule-dashboard/app-content-header.html',
    'opflow/model/room',
    'opflow/model/users'
], function(
    $,
    hbr,
    headerTemplate,
    roomModel,
    usersModel
    ) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(headerTemplate);

        var headerContext = { opflow: OpFlow };

        roomModel.getGroups(function(roomGroups) {
            headerContext.roomGroups = roomGroups;

            usersModel.searchUsers(null, 1, function(surgeons) {
                headerContext.surgeons = surgeons;

                // Insert the compiled app-header-template into the DOM.
                $('#content-app-heading').html(compiledHeader(headerContext));

                // Force and update of the Rooms dropdown
                $('#room-group').trigger('room-group-selected');
            });

        });

        // Update the Room dropdown when the Room Group selection changes.
        var $contentAppHeading = $('#content-app-heading');
        $contentAppHeading.on('change', '#room-group', function(e) {
            e.preventDefault();
            $(this).trigger('room-group-selected');
        });
        $contentAppHeading.on('room-group-selected', '#room-group', function(e) {
            roomModel.get($(this).val(), null, function(rooms) {

                var $roomsSelect = $('#room');
                $roomsSelect.find('option').remove();
                $.each(rooms, function() {
                    var html = '<option value="' + this.RoomID + '">' + this.RoomDescription + '</option>';
                    $roomsSelect.append(html);
                });

            });
        });



    };

    // Initialize the page.
    init();

    // Public API
    return {};
});