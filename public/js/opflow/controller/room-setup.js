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

    var params = {
        RoomSetupID: roomSetupId,
        RoomTypeID: 0,
        PatientPositionID: 0,
        RoomTypeDescription: "string",
        OwnerUserID: 0,
        SetupName: "string",
        PatientPosition: "string",
        PatientAccess: "string",
        BedOrientation: 0,
        Comments: "string",
        StaffPositions: [
            {
                "RoomSetupID": 0,
                "StaffRoleID": 0,
                "StaffPosition": "string"
            }
        ],
        SetupEquipment: [
            {
                "RoomSetupEquipmentID": 0,
                "RoomSetupID": 0,
                "ItemID": 0,
                "ItemDescription": "string",
                "EquipmentPosition": "string"
            }
        ],
        SetupItems: [
            {
                RoomSetupItemID: 0,
                RoomSetupID: 0,
                ItemID: 0,
                ItemDescription: "string",
                ItemQuantity: 0,
                ItemCost: 0
            }
        ]
    }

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
        var context = { opflow: OpFlow };

        // Get room setup data
        rooms.getSetup(roomSetupId, 1, function(roomSetupData) {
            var roomSetup = roomSetupData[0];
            context = roomSetup;

            // There's probably a better way to do this.
            params = $.extend(true, {}, context);

            rooms.getRoomTypes(1, function(roomTypes) {
                context.roomTypes = roomTypes;

                rooms.getPatientPositions(function(patientPositions) {

                    items.find('EQUIPMENT', null, false, function(equipmentItems) {
                        context.equipmentItems = equipmentItems;

                        items.find('INSTRUMENT', null, false, function(instrumentItems) {
                            context.instrumentItems = instrumentItems;

                            // Populate and render the setup template
                            console.log(context);

                            context.patientPositions = patientPositions;
                            $('#setup-target').html(compiledSetup(context));

                            // Insert the compiled app-header-template into the DOM.
                            $('#content-app-heading').html(compiledHeader(context));
                        });
                    });
                });
            });
        });

        // Event handler for Save Room Setup button
        $('#save-room-setup-btn').on('click', function(e) {
           saveRoomSetup();
        });
    };

    /**
     * Saves the current room setup based on the current state of the view and refreshes the page.
     * @return void
     */
    var saveRoomSetup = function()
    {
        if (roomSetupId != null) {
            // Update existing room setup
            rooms.updateSetup(
                roomSetupId,
                params,
                function(data) {
                    console.log(data);
                }
            )



        } else {
            // Create new room setup
        }
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});