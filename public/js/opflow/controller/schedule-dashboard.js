/**
 * /card-list.html page.
 */
define([
    'jquery',
    'handlebars',
    'moment',
    'text!opflow/view/schedule-dashboard/app-content-header.html',
    'opflow/model/room',
    'opflow/model/users',
    'text!opflow/view/partials/flow-step-instructions-template.html',
    'opflow/model/surgery'
], function(
    $,
    hbr,
    moment,
    headerTemplate,
    roomModel,
    usersModel,
    flowStepInstructionsTemplate,
    surgeryModel
    ) {

    var filterStartTime = moment();

    var compiledFlowStepInstructionsTemplate = hbr.compile(flowStepInstructionsTemplate);

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Set the report start time to one hour before the current time, rounded to the nearest top hour.
        filterStartTime = filterStartTime.startOf('hour').subtract(1, 'hours');

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(headerTemplate);

        var headerContext = { opflow: OpFlow };

        // jQuery object containing the DOM of filter results.
        var $filterResults = $('#filter-results');

        // Load data into filter dropdowns
        roomModel.getGroups(function(roomGroups) {
            headerContext.roomGroups = roomGroups;
            usersModel.searchUsers(null, 1, function(surgeons) {
                headerContext.surgeons = surgeons;
                headerContext.filterDate = moment(filterStartTime).format('YYYY-MM-DD');
                // Insert the compiled app-header-template into the DOM.
                $('#content-app-heading').html(compiledHeader(headerContext));
                // Force and update of the Rooms dropdown
                $('#room-group').trigger('room-group-selected');
                _refresh();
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

        // Event handler for surgery information link
        $filterResults.on('click', '.surgery-info-btn', function(e) {
            e.preventDefault();
            $('#surgery-info-modal').modal('show');
        });

        // Event handler for surgery messaging link
        $filterResults.on('click', '.messaging-btn', function(e) {
            e.preventDefault();
            $('#messaging-modal').modal('show');
        });

    };

    var _refresh = function() {

        var context = {};

        // Calculate the six times to display on the screen.
        var timeIntervals = [];
        var currentTimeInterval = filterStartTime;
        for (var i = 0; i < 11; i++) {
            timeIntervals.push(currentTimeInterval);
            $('#time-interval-' + i).text(currentTimeInterval.format('h A'));
            currentTimeInterval.add(30, 'minutes');
        }
        context.timeIntervals = timeIntervals;

        // Define search parameters
        var surgeonUserId = $('#surgeon').val();
        var roomId = $('#room').val();
        var begDate = filterStartTime.format('YYYY-MM-DD HH:mm');
        var endDate = currentTimeInterval.format('YYYY-MM-DD HH:mm');

        // Define null values for unspecified filters
        if (surgeonUserId == 0 || surgeonUserId == '') surgeonUserId = null;
        if (roomId == 0 || roomId == '') roomId = null;

        surgeryModel.searchCases(surgeonUserId, roomId, null, null, begDate, endDate, function(data) {
            console.log('Search Results:');
            console.log(data);
        });


    };

    // Initialize the page.
    init();

    // Public API
    return {};
});