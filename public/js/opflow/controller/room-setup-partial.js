/**
 * Controller for the Room Setup partial that is common to both the Room Setup and Dashboard pages.
 */
define([
    'jquery',
    'handlebars',
    'opflow/model/room',
    'opflow/model/item',
    'text!opflow/view/room-setup/setup.html'
], function($, hbr, room, items, setupTemplate) {

    /*******************************************************************************************************************
     * PRIVATE MEMBERS
     ******************************************************************************************************************/

    /**
     * This default object is replaced with the initial state of the room setup
     * through an AJAX request on page load.  It is modified and sent back to the
     * API when the user clicks the "Save Room Setup" button on the UI.
     * @type {Object}
     */
    var params = {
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
        ],
        EquipmentItems: [],
        InstrumentItems: []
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
    var _updateArmLegPositionImage = function (patientExtremityPositionId) {
        if (patientExtremityPositionId != null)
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
        var roomSetup = {};

        // Reset the items that will be later re-built by examining the current state of the UI.
        roomSetup.StaffPositions = [];
        roomSetup.SetupEquipment = [];
        roomSetup.SetupItems = [];
        roomSetup.SetupImages = [];

        // Update the model with values from the current state of the UI
        roomSetup.RoomTypeID = $('#room-type').val();
        roomSetup.LateralityID = $('#laterality').val();
        roomSetup.PatientExtremityPositionID = $('#arm-leg-position').val();
        roomSetup.PatientPosition = $('#patient-position:selected').text();
        roomSetup.BedOrientationID = $('#bed-orientation').val();

        // Add Staff Positions to the data model
        $('.room-setup-staff-position').each(function() {
            var $this = $(this);
            var staffPosition = {
                StaffRoleID: $this.find('select.setup-staff-role').find(':selected').val(),
                StaffPosition: $this.find('select.setup-staff-position').find(':selected').val()
            };
            roomSetup.StaffPositions.push(staffPosition);
        });

        // Add Setup Equipment to the data model
        $('#room-setup-equipment-table').find('.room-setup-equipment').each(function() {
            var $this = $(this);
            var setupEquipment = {
                ItemID: $this.find('select.setup-equipment-item').find(':selected').val(),
                ItemDescription: $this.find('select.setup-equipment-item').find(':selected').text(),
                EquipmentPosition: $this.find('select.setup-equipment-position').find(':selected').val(),
                RoomSetupEquipmentID: $this.data('room-setup-equipment-id')
            };
            roomSetup.SetupEquipment.push(setupEquipment);
        });

        // Add Setup Instruments to the data model
        $('.room-setup-item').each(function() {
            var $this = $(this);
            var setupItem = {
                ItemID: $this.find('select.setup-instrument-item').find(':selected').val(),
                ItemQuantity: $this.find('select.setup-item-quantity').find(':selected').val(),                       // User-entered
                RoomSetupItemID: $this.data('setup-item-id')     // Pass the existing one if one exists.
            };
            roomSetup.SetupItems.push(setupItem);
        });

        // Add Image Labels to the data model
        $('.room-setup-image').each(function () {
            var $this = $(this);
            var setupImage = {
                RoomSetupImageID: $this.data('id'),
                Label: $this.find('.room-setup-label').val()     // Pass the existing one if one exists.
            };
            roomSetup.SetupImages.push(setupImage);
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
            var position = roomSetup.StaffPositions[i];

            if (position.StaffPosition != '') {
                var roleName = window.getStaffRoleNameByStaffRoleId(position.StaffRoleID);

                position.ItemDescription = roleName + _getSurgeryUser(position.StaffRoleID);
                itemsByStation[position.StaffPosition.toLowerCase()].push(position);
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

        $.each(itemsByStation, function(stationName, items) {
            var selector = '.placeholder-' + stationName;
            var backgroundColor = '';
            var itemNames = [];
            for (var i = 0; i < items.length; i++) {
                var item = items[i];

                itemNames.push(item.ItemDescription);
                if (item.StaffRoleID != null)
                    backgroundColor += window.APP_ROLE_COLORS[item.StaffRoleID];
            }

            if (backgroundColor == 'black')
                backgroundColor = 'white';

            $(selector).html(itemNames.join('<br>'))
                .css('background-color', backgroundColor);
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
            
            // Get room setup data
            room.getSetupDetail(roomSetupId, function(roomSetupData) {
                var context = roomSetupData;

                context.StaffRoles = window.APP_ROLES_NAMES;

                var roomSetup = {};
                if (roomSetupData.RoomSetups != null && roomSetupData.RoomSetups.length > 0) {
                    roomSetup = roomSetupData.RoomSetups[0];

                    // Inject addtional equipment items, if any.
                    roomSetup.SetupEquipment = roomSetup.SetupEquipment.concat(additionalEquipmentItems);

                    context.RoomSetup = roomSetup;
                }

                context.readOnly = readOnly;
                context.notReadOnly = !readOnly;        // Because Handlebars.

                $('#setup-target').html(compiledSetup(context));

                var images = $('.setup-image');

                $.each(images, function (idx, image) {
                    var imageId = $(image).data('id');

                    if (imageId == '') // Nothing yet uploaded, nothing to download
                        return;

                    room.getRoomSetupImage(roomSetupId, imageId, function (data) {
                        $(image).attr('src', data.DocumentBytes);
                    });
                });

                // initialize selects where appropriate
                $.each($('select.initializable'), function (index, select) {
                    var $select = $(select);
                    $select.val($select.data('original-value'));
                });

                $('#room-setup-description').html(roomSetup.SetupName);

                // Update UI based on fetched data
                _updateBedOrientationImage(roomSetup.BedOrientation);

                // Update the model with fetched data
                params = $.extend(true, {}, context);

                _refreshPatientPositionPlaceholders();
                _updateArmLegPositionImage(roomSetup.PatientExtremityPositionID);

                successCallback(context);
            });
        },

        /**
         * Expose the updateArmLegPosition function to the public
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

        getEquipmentItems: function() {
            return params.EquipmentItems;
        },
        getStaffRoles: function () {
            return params.StaffRoles;
        },
        getInstrumentItems: function () {
            return params.InstrumentItems;
        },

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