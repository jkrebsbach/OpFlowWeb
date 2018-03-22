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

    /*******************************************************************************************************************
     * PRIVATE MEMBERS
     ******************************************************************************************************************/

    var roomSetupId = null;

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
        rooms.getSetup(roomSetupId, function(roomSetupData) {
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

                            // Update UI based on fetched data
                            _updateBedOrientationImage($('#bed-orientation').val());
                            updateArmLegPositionImage();
                            updatePatientPositionImage();
                        });
                    });
                });
            });
        });

        // Register event handlers for manipulating Room Setup
        registerEventHandlers();
    };

    /**
     * Saves the current room setup based on the current state of the view and refreshes the page.
     * @return {}
     * @private
     */
    var _getRoomSetupModelFromCurrentUiState = function()
    {

        // TODO: Validate that StaffPosition locations are unique for a Room Setup

        // Build the data model to save from the current state of the UI.

        // Start with the initial state of the room setup when the page was loaded.
        var roomSetup = params;

        // Reset the items that will be later re-built by examining the current state of the UI.
        roomSetup.StaffPositions = [];
        roomSetup.SetupEquipment = [];
        roomSetup.SetupItems = [];

        // Update the model with values from the current state of the UI
        roomSetup.RoomTypeID = $('#room-type').val();
        roomSetup.PatientPositionID = $('#patient-position').val();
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
        $('.room-setup-equipment').each(function() {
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
     * Calls the API to persist the room setup.
     * @param roomSetupModel
     * @param successCallback
     * @private
     */
    var _updateRoomSetup = function(roomSetupModel)
    {
        // TODO: Differentiate between UPDATES and CREATES.
        // TODO: Make this work after getting a working example from Jeff.
        rooms.updateSetup(
            roomSetupId,
            roomSetupModel,
            function(data) {
                location.reload();
            }
        );
    };

    /**
     * Register all event handlers for the page
     * Includes event handlers for the app-content- header AND setup templates.
     */
    var registerEventHandlers = function()
    {
        /**
         * The jQuery element to which all events on the page (except those that happen in the header) get propagated
         * @type {*}
         */
        var $setupTarget = $('#setup-target');

        // TODO: Refactor this; we may be displaying this header in a modal instead of natively on a page.
        /**
         * The jQuery element to which all events in the app-content-header will get propagated
         * @type {*}
         */
        var $contentAppHeading = $('#content-app-heading');

        $('#content-app-heading').on('click', '#patient-position', function(e) {
             updatePatientPositionImage();
        });

        // Event handler for Save Room Setup button
        $('#save-room-setup-btn').on('click', function(e) {
            _updateRoomSetup(_getRoomSetupModelFromCurrentUiState());
        });

        // Event handler for Remove Setup Equipment and Remove Setup Item buttons
        $setupTarget.on('click', '.remove-equipment-item,.remove-setup-item', function(e) {
            e.preventDefault();
            $(this).closest('tr').remove();
        });

        // Event handler for Add New Setup Equipment
        $setupTarget.on('click', '#add-equipment-item', function(e) {
            e.preventDefault();
            var $this = $(this);
            var $selectedItem = $('#new-setup-equipment-item').find(':selected');
            var context = {
                ItemDescription: $selectedItem.text(),
                ItemID: $selectedItem.val(),
                EquipmentPosition: $('#new-setup-equipment-position').val(),
                RoomSetupEquipmentID: ''
            };
            // Add a new row to the table.
            // TODO: Add caching so that the Handlebars template is not compiled more than once.
            var templateSource = $('#create-equipment-setup-item').html();
            var template = hbr.compile(templateSource);
            $this.closest('table').find('tbody').append(template(context));
        });

        // Event handler for Add New Setup Item
        $setupTarget.on('click', '#add-instrument-item', function(e) {
            e.preventDefault();
            var $this = $(this);
            var $selectedItem = $('#new-setup-instrument-item').find(':selected');
            var context = {
                ItemDescription: $selectedItem.text(),
                ItemID: $selectedItem.val(),
                ItemQuantity: $('#new-setup-item-quantity').val()
            };
            // Add a new row to the table.
            // TODO: Add caching so that the Handlebars template is not compiled more than once.
            var templateSource = $('#create-instrument-setup-item').html();
            var template = hbr.compile(templateSource);
            $this.closest('table').find('tbody').append(template(context));
        });

        // Update Bed Orientation Image
        $contentAppHeading.on('change', '#bed-orientation', function() {
            _updateBedOrientationImage($(this).val());
        });

        // Update arm/leg posotion image
        $contentAppHeading.on('change', '#arm-leg-position', function() {
            updateArmLegPositionImage();
        });
    };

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
     * Update the arm-leg-position-image based on the current selection of the arm-leg-position select box.
     */
    var updateArmLegPositionImage = function()
    {
        $('#arm-leg-position-image').prop('src', '/img/arm_leg_positions/' + $('#arm-leg-position').val());
    };

    var updatePatientPositionImage = function()
    {
        $('#patient-position-image').prop('src', OpFlow.ApiBaseUrl + '/api/image/patientPosition?patientPositionId=' + $('#patient-position').val());
    };

    // Initialize the page.
    init();

    /*******************************************************************************************************************
     * PUBLIC MEMBERS
     ******************************************************************************************************************/

    // Public API
    return {

        /**
         * Expose the _updateRoomSetup function to the public.
         * @return void
         */
        updateRoomSetup: _updateRoomSetup,

        /**
         * Expose the _getRoomSetupModelFromCurrentUiState function to the public.
         * @return {}
         */
        getRoomSetupModelFromCurrentUiState: _getRoomSetupModelFromCurrentUiState,

        /**
         * Expose the _updateBedOrientationImage function to the public.
         */
        updateBedOrientationImage: _updateBedOrientationImage

    };
});