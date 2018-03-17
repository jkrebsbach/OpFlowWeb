/**
 * /room.html page.
 */
define([
    'jquery',
    'handlebars',
    'opflow/model/rooms',
    'text!opflow/view/room-setup/app-content-header.html',
    'text!opflow/view/room-setup/setup.html'
], function($, hbr, rooms,headerTemplate, setupTemplate) {

    var roomSetupId = null;

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // TODO: Fetch the Room Setup ID from the URL query parameter instead of hard coding.
        roomSetupId = 1;

        // Asynchronously load and compile the handlebars templates for this page.
        var compiledHeader = hbr.compile(headerTemplate);
        var compiledSetup = hbr.compile(setupTemplate);
        var headerContext = { opflow: OpFlow };

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader(headerContext));

        // Get room setup data
        rooms.getSetup(roomSetupId, 1, function(roomSetupData) {
            var roomSetup = roomSetupData[0];
            var context = {
                roomSetup: roomSetup
            };

            rooms.getRoomTypes(1, function(roomTypes) {
                context.roomTypes = roomTypes;

                rooms.getPatientPositions(function(patientPositions) {
                    context.patientPositions = patientPositions;
                    console.log(context);
                    $('#setup-target').html(compiledSetup(context));
                });


            });

        });



        // Test rooms model functions
//        rooms.getSetups(1, function(data) {
//            console.log({ setups: data});
//        });
//        rooms.getPatientPositions(function(data) {
//            console.log({ patientPositions: data });
//        });
//        rooms.getRoomTypes(1, function(data) {
//            console.log({ roomTypes: data });
//        });
//        rooms.getSetup(1, 1, function(data) {
//            console.log(data);
//        });

    };

    // Initialize the page.
    init();

    // Public API
    return {};
});