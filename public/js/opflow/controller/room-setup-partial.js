/**
 * Controller for the Room Setup partial that is common to both the Room Setup and Dashboard pages.
 */
define([
    'jquery',
    'handlebars',
    'opflow/model/rooms',
    'opflow/model/item',
    'text!opflow/view/room-setup/setup.html'
], function($, hbr, rooms, items, setupTemplate) {

    /*******************************************************************************************************************
     * PRIVATE MEMBERS
     ******************************************************************************************************************/

    // Declare and initialize a default value for roomSetupId.
    var roomSetupId = 1;

    /**
     * This default object is replaced with the initial state of the room setup
     * through an AJAX request on page load.  It is modified and sent back to the
     * API when the user clicks the "Save Room Setup" button on the UI.
     * @type {Object}
     */
    var params = {
        RoomSetupID: roomSetupId,
        RoomTypeID: 0,
        PatientPositionID: 0,
        PatientExtremityPositionID: 0,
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
    };

    /**
     * An array of Equipment objects injected into this object, that should be displayed on the UI in addition to the
     * Equipment objects fetched from the Room Setup entity.
     *
     * When this partial is displayed within the context of a Surgery, it should include all equipment listed on the
     * card associated with that surgery.
     *
     * @type {Array}
     */
    var additionalEquipmentItems = [];

    /**
     * Users assigned to a particular surgery.  These users will be cross-referenced with role locations on the
     * room setup images, and their names will be included.
     * @type {Array}
     */
    var surgeryUsers = [];

    /**
     * Updates the Bed Orientation Image based on the current selection of the Bed Orientation dropdown.
     * @param degrees
     * @private
     */
    var _updateBedOrientationImage = function(degrees) {
        var imageUrl = '/img/bed_orientation/';
        switch (parseInt(degrees)) {
            case 45: imageUrl += '45.png'; break;
            case 90: imageUrl += '90.png'; break;
            case 180: imageUrl += '180.png'; break;
            case 360:
            default:
                imageUrl += '360.png';
        }

        $('#bed-orientation-image').prop('src', imageUrl);
    };

    /**
     * Updates the Patient Position image based on the current selection of the Patient Position dropdown.
     * @param patientPosition
     * @private
     */
    var _updatePatientPositionImage = function(patientPosition)
    {
        $('#patient-position-image').prop('src', OpFlow.ApiBaseUrl + '/api/image/patientPosition?patientPositionId=' + patientPosition);
    };

    /**
     * Updates the Patient Position image based on the current selection of the Patient Position dropdown.
     * @param patientPosition
     * @private
     */
    var _updateArmLegPositionImage = function (patientExtremityPositionId) {
        $('#arm-leg-position-image').prop('src', '/img/arm_leg_positions/' + patientExtremityPositionId + '.png');
    };

    /**
     * Return a populated RoomSetup object based on both initial parameters and changes to the UI.
     * @return {Object}
     * @private
     */
    var _getRoomSetupModelFromCurrentUiState = function()
    {
        // TODO: Validate that StaffPosition locations are unique for a Room Setup

        // Build the data model to save from the current state of the UI.

        // Start with the initial state of the room setup when the page was loaded.
        var roomSetup = $.extend(true, {}, params);

        // Reset the items that will be later re-built by examining the current state of the UI.
        roomSetup.StaffPositions = [];
        roomSetup.SetupEquipment = [];
        roomSetup.SetupItems = [];

        // Update the model with values from the current state of the UI
        roomSetup.RoomTypeID = $('#room-type').val();
        roomSetup.PatientPositionID = $('#patient-position').val();
        roomSetup.PatientExtremityPositionID = $('#arm-leg-position').val();
        roomSetup.PatientPosition = $('#patient-position:selected').text();
        roomSetup.BedOrientation = $('#bed-orientation').val();

        // Add Staff Positions to the data model
        $('.room-setup-staff-position').each(function() {
            var $this = $(this);
            var staffPosition = {
                RoomSetupID: roomSetupId,
                StaffRoleID: $this.data('role-id'),
                StaffPosition: $this.find('select').find(':selected').val()
            };
            roomSetup.StaffPositions.push(staffPosition);
        });

        // Add Setup Equipment to the data model
        $('#room-setup-equipment-table').find('.room-setup-equipment').each(function() {
            var $this = $(this);
            var setupEquipment = {
                RoomSetupID: roomSetupId,
                ItemID: $this.data('item-id'),
                ItemDescription: $this.find('.item-description').text(),
                EquipmentPosition: $this.find('select').find(':selected').val(),
                RoomSetupEquipmentID: $this.data('room-setup-equipment-id')
            };
            roomSetup.SetupEquipment.push(setupEquipment);
        });

        $('.room-setup-item').each(function() {
            var $this = $(this);
            var setupItem = {
                RoomSetupID: roomSetupId,
                ItemID: $this.data('item-id'),
                ItemQuantity: $this.find('.setup-item-quantity').text(),                        // User-entered
                RoomSetupItemID: null               // Pass the existing one if one exists.
            };
            roomSetup.SetupItems.push(setupItem);
        });

        return roomSetup;
    };

    /**
     * Return the name of the person assigned to the given role, from the array of SurgeryUsers
     * injected into this object, if any.
     * @param staffRoleId
     * @return string
     * @private
     */
    var _getSurgeryUser = function(staffRoleId)
    {
        if (staffRoleId == 0 || surgeryUsers.length == 0) {
            return '';
        }

        for (var i = 0; i < surgeryUsers.length; i++) {
            if (surgeryUsers[i].RoleID == staffRoleId) {
                return ': ' + surgeryUsers[i].FirstName + ' ' + surgeryUsers[i].LastName;
            }
        }

        return '';
    }

    /**
     * Update the labels around the table picture.
     * @return void
     */
    var _refreshPatientPositionPlaceholders = function()
    {
        var roomSetup = _getRoomSetupModelFromCurrentUiState();

        // Refresh Setup Equipment

        var itemsByStation = {
            h2: [],
            a2: [],
            t2: [],
            l2: [],
            l3: [],
            l1: [],
            t1: [],
            a1: [],
            h1: [],
            h3: []
        };

        // Add Role Names to each station
        for (var i = 0; i < roomSetup.StaffPositions.length; i++) {
            if (roomSetup.StaffPositions[i].StaffPosition != '') {
                roomSetup.StaffPositions[i].ItemDescription =
                        window.getStaffRoleNameByStaffRoleId(roomSetup.StaffPositions[i].StaffRoleID) +
                        _getSurgeryUser(roomSetup.StaffPositions[i].StaffRoleID);
                itemsByStation[roomSetup.StaffPositions[i].StaffPosition.toLowerCase()].push(
                    roomSetup.StaffPositions[i]
                );
            }
        }

        // Add Setup Equipment Items to each station
        for (var i = 0; i < roomSetup.SetupEquipment.length; i++) {
            if (roomSetup.SetupEquipment[i].EquipmentPosition != '') {
                itemsByStation[roomSetup.SetupEquipment[i].EquipmentPosition.toLowerCase()].push(
                    roomSetup.SetupEquipment[i]
                );
            }
        }

        $.each(itemsByStation, function(stationName, item) {
            var selector = '.placeholder-' + stationName;
            var itemNames = [];
            for (var i = 0; i < item.length; i++) {
                itemNames.push(item[i].ItemDescription);
            }
            $(selector).html(itemNames.join('<br>'));
        });

    };

    /*******************************************************************************************************************
     * PUBLIC MEMBERS
     ******************************************************************************************************************/

    // Public API
    return {

        /**
         * Renders the Room Setup partial for the specified and passes an object containing all data related to
         * the room setup to the success callback.
         * @param roomSetupId
         * @param readOnly
         * @param successCallback
         */
        showRoomSetup: function(roomSetupId, readOnly, successCallback)
        {
            var compiledSetup = hbr.compile(setupTemplate);
            if (roomSetupId == null) {
                var context = {};
                $('#setup-target').html(compiledSetup(context));
                successCallback(context);
                return;
            }

            // Get room setup data
            rooms.getSetup(roomSetupId, function(roomSetupData) {
                var roomSetup = roomSetupData[0];
                var context = roomSetup;
                context.readOnly = readOnly;
                context.notReadOnly = !readOnly;        // Because Handlebars.

                // Inject addtional equipment items, if any.
                context.SetupEquipment = context.SetupEquipment.concat(additionalEquipmentItems);

                rooms.getRoomTypes(1, function(roomTypes) {
                    context.roomTypes = roomTypes;

                    rooms.getPatientPositions(function(patientPositions) {

                        items.find('EQUIPMENT', null, false, function(equipmentItems) {
                            context.equipmentItems = equipmentItems;

                            items.find('INSTRUMENT', null, false, function(instrumentItems) {
                                context.instrumentItems = instrumentItems;

                                context.patientPositions = patientPositions;
                                $('#setup-target').html(compiledSetup(context));

                                // Update UI based on fetched data
                                _updateBedOrientationImage(context.BedOrientation);
                                _updatePatientPositionImage(context.PatientPositionID);

                                // Update the model with fetched data
                                params = $.extend(true, {}, context);

                                _refreshPatientPositionPlaceholders();
                                _updatePatientPositionImage(roomSetup.PatientPositionID);
                                _updateArmLegPositionImage(roomSetup.PatientExtremityPositionID);

                                successCallback(context);
                            });
                        });
                    });
                });
            });
        },

        /**
         * Expose the updatePatientPosition function to the public
         * @param patientPosition
         * @return void
         */
        updatePatientPositionImage: _updatePatientPositionImage,

        /**
         * Expose the updatePatientPosition function to the public
         * @param armLegPosition
         * @return void
         */
        updateArmLegPositionImage: _updateArmLegPositionImage,

        /**
         * Expose the updateBedOrientationImage function to the public
         * @param degrees
         * @return void
         */
        updateBedOrientationImage: _updateBedOrientationImage,

        /**
         * Inject additional equipment items to display on the user interface.
         * @param equipmentItems
         * @return void
         */
        injectAdditionalEquipmentItems: function(equipmentItems)
        {
            additionalEquipmentItems = equipmentItems;
        },

        /**
         * Saves the current room setup based on the current state of the view and refreshes the page.
         * @return {}
         * @private
         */
        getRoomSetupModelFromCurrentUiState: _getRoomSetupModelFromCurrentUiState,

        refreshPatientPositionPlaceholders: _refreshPatientPositionPlaceholders,

        /**
         * If the room setup is within the context of a surgery, inject surgery users into this room setup.
         * @param theSurgeryUsers
         */
        injectSurgeryUsers: function(theSurgeryUsers)
        {
            surgeryUsers = theSurgeryUsers;
        }
    };
});