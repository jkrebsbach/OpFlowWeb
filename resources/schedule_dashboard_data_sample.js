//  Data                                                                                    // Display
var context = {
    displayTimeIntervals: [
    ],
    timeIntervals: [
    ],
    rooms: [
        {                                                                                   // Row
            roomId: 1,
            roomDescription: 'OR 1',                                                        // Row.column-1
            surgeryStartTimes: [
                {
                    scheduleTime: '2018-05-31T09:00:00',                                    // 30 minute column
                    surgeries: [
                        {                                                                   // Vertically stacked panel within the column
                            BundleDescription: 'BREAST, MASTECTOMY/REDUCTION',
                            BundleID: 6,
                            CardID: 6,
                            PatientID: 68,
                            PatientInitials: '__(Derived)__',
                            SurgeryID: 127
                            // Other properties as returned from API
                        }
                    ]
                }
            ]
        }
    ]
};

/**
 * Procedure:
 *
 * 1.  Create context.rooms => an array of room objects inside the context object.
 * 2.  For each room, create a context.rooms.surgeryStartTimes array, between begin and end, at 30 minute intervals.
 * 3.  For each room-surgeryStartTime:
 *          - Create an empty "surgeries" array.
 *          - Loop through the list of surgeries fetched from the API.
 *          - Find all of those having the specific room, and whose start time is between [ScheduleTime, (ScheduleTime+30)).
 *          - Add each of these surgeries to the "surgeries" array.
 *          - Calculate the projected elapsed time for the surgery based on its assigned flow.
 *          - Determine the width of each of the panels based on the elapsed time: (use CSS to set visible overflows)
 *                  Unknown         200%
 *                  :30             100%
 *                  1:00            200%
 *                  1:30            300%
 *                  2:00            400%
 *                  2:30            500%
 *                  3:00            600%
 *                  3:30            700%
 *                  4:00            800%
 *                  4:30            900%
 *                  5:00            1000%
 *                  - Adjust the width so that if the projected end time of the surgery exceeds the bounds of the
 *                      viewable area, truncate the right edge to fit the screen.
 *
 * Displaying the context in Handlebars:
 * {{#each rooms}}                                  // Room row
 *      {{#each surgeryStartTimes}}                 // 30 minute column
 *          {{#each surgeries}}                     // multiple panels, stacked vertically, inside the column
 *
 *
 *
 * Surgeries with start times prior to the start time filter, but that flow into the project start time, will not be
 * shown yet.  To fix this issue do the following:
 *      - Fetch all surgeries, matching the filters, with start times between [{filterStartTime - 8 hours, filterStartTime]
 *      - Calculate the projected elapsed time for the surgery based on its assigned flow.
 *      - Determine whether the projected end time of the surgery is greater than the filter start time, and if so,
 *          calculate by how much (let this value be called the "OVERFLOW DURATION".
 *      - For each surgery with a non-zero overflow duration:
 *          - Append the surgery to the FIRST element in the context.rooms.surgeryStartTimes.surgeries array.
 *          - Determine the width of the panel, using the table above, based on the Overflow Duration.
 *
 * FUNCTIONS
 * getDisplayWidth(startTime, endTime):int
 * getElapsedTime(flowId):int (minutes)
 * getEndTime(startTime, durationInMinutes):moment
 *
 *
 *
 */
