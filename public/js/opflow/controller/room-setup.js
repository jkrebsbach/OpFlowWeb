/**
 * /room.html page.
 */
define([
    'jquery',
    'handlebars',
    'opflow/model/rooms',
    'opflow/model/item',
    'text!opflow/view/room-setup/app-content-header.html',
    'text!opflow/view/room-setup/setup.html'
], function($, hbr, rooms, items, headerTemplate, setupTemplate) {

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

        // Get room setup data
        rooms.getSetup(roomSetupId, 1, function(roomSetupData) {
            var roomSetup = roomSetupData[0];
            var setupContext = {
                roomSetup: roomSetup
            };

            rooms.getRoomTypes(1, function(roomTypes) {
                setupContext.roomTypes = roomTypes;

                rooms.getPatientPositions(function(patientPositions) {

                    items.find('EQUIPMENT', null, false, function(equipmentItems) {
                        setupContext.equipmentItems = equipmentItems;

                        items.find('INSTRUMENT', null, false, function(instrumentItems) {
                            setupContext.instrumentItems = instrumentItems;

                            // Populate and render the setup template
                            console.log(setupContext);
                            setupContext.patientPositions = patientPositions;
                            $('#setup-target').html(compiledSetup(setupContext));

                            // Populate and render the header template
                            headerContext.PatientPosition = roomSetup.PatientPosition;
                            headerContext.RoomTypeDescription = roomSetup.RoomTypeDescription;
                            headerContext.SetupName = roomSetup.SetupName;
                            headerContext.BedOrientation = roomSetup.BedOrientation;
                            headerContext.roomTypes = setupContext.roomTypes;
                            headerContext.patientPositions = setupContext.patientPositions;

                            // Insert the compiled app-header-template into the DOM.
                            $('#content-app-heading').html(compiledHeader(headerContext));

                        });
                    });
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