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
    'opflow/model/surgery',
    'text!opflow/view/schedule-dashboard/results.html'
], function(
    $,
    hbr,
    moment,
    headerTemplate,
    roomModel,
    usersModel,
    flowStepInstructionsTemplate,
    surgeryModel,
    resultsTemplate
    ) {

    var filterStartTime = moment();

    var compiledFlowStepInstructionsTemplate = hbr.compile(flowStepInstructionsTemplate);

    var compiledResultsTemplate = hbr.compile(resultsTemplate);

    var rooms;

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
            });
        });

        // Update the Room dropdown when the Room Group selection changes.
        var $contentAppHeading = $('#content-app-heading');
        $contentAppHeading.on('change', '#room-group', function(e) {
            e.preventDefault();
            $(this).trigger('room-group-selected');
        });
        $contentAppHeading.on('room-group-selected', '#room-group', function(e) {
            roomModel.get($(this).val(), null, function(roomsData) {

                rooms = roomsData;

                var $roomsSelect = $('#room');
                $roomsSelect.find('option').remove();
                $.each(roomsData, function() {
                    var html = '<option value="' + this.RoomID + '">' + this.RoomDescription + '</option>';
                    $roomsSelect.append(html);
                });

                _refresh();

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

    /**
     * Calculates search results and refreshes the page.
     * @private
     */
    var _refresh = function() {

        var context = {};

        // Calculate the six times to display on the screen.
        var timeIntervals = [];
        var currentTimeInterval = filterStartTime;
        var displayTimeIntervals = [];
        for (var i = 0; i < 11; i++) {
            timeIntervals.push(currentTimeInterval);
            if (i % 2 ==0) {
                displayTimeIntervals.push(currentTimeInterval.format('h A'));
            }
            currentTimeInterval.add(30, 'minutes');
        }
        context.timeIntervals = timeIntervals;
        context.displayTimeIntervals = displayTimeIntervals;
        context.rooms = rooms;

        for (var i = 0; i < context.rooms.length; i++) {
            context.rooms[i].surgeryStartTimes = [];
            for (var j = 0; j < context.timeIntervals.length; j++) {
                context.rooms[i].surgeryStartTimes[j] = {
                    scheduleTime:   context.timeIntervals[j],
                    surgeries: []
                };
            }
        }

        console.log(context);

        // Define search parameters
        var surgeonUserId = $('#surgeon').val();
        var roomId = $('#room').val();
        var begDate = filterStartTime.format('YYYY-MM-DD HH:mm');
        var endDate = currentTimeInterval.format('YYYY-MM-DD HH:mm');

        // Define null values for unspecified filters
        if (surgeonUserId == 0 || surgeonUserId == '') surgeonUserId = null;
        if (roomId == 0 || roomId == '') roomId = null;

        surgeryModel.searchCases(surgeonUserId, roomId, null, null, begDate, endDate, function(allSurgeries) {
//            console.log('Search Results:');
//            console.log(allSurgeries);




            $('#search-results').html(compiledResultsTemplate(context));
        });


    };

    /**
     * Returns the CSS width property of the panel based on a surgery's start time and duration.
     * @param startTime moment
     * @param duration  int
     * @returns {number}
     */
    var getDisplayWidth = function(startTime, duration) {
        return 0;
    };

    /**
     * Retrieves the flow, calculates its entire estimated elapsed time in minutes, and passes that
     * value to the success callback.
     * @param flowId int
     * @param successCallback
     */
    var getElapsedTime = function(flowId, successCallback) {

    };

    /**
     * Returns the moment of the end time of the surgery, based on the provided start time and duration in minutes.
     * @param startTime moment
     * @param duration int
     * @returns {*}
     */
    var getEndTime = function(startTime, duration) {
        return moment();
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});