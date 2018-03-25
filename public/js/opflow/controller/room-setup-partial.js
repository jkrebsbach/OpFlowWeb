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

    var updatePatientPositionImage = function(patientPosition)
    {
        $('#patient-position-image').prop('src', OpFlow.ApiBaseUrl + '/api/image/patientPosition?patientPositionId=' + patientPosition);
    };

    var registerEventHandlers = function()
    {

    }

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
         * @return {}
         */
        showRoomSetup: function(roomSetupId, readOnly, successCallback)
        {
            var compiledSetup = hbr.compile(setupTemplate);

            // Get room setup data
            rooms.getSetup(roomSetupId, function(roomSetupData) {
                var roomSetup = roomSetupData[0];
                var context = roomSetup;
                context.readOnly = readOnly;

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
                                updatePatientPositionImage(context.PatientPositionID);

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
        updatePatientPositionImage: updatePatientPositionImage,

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
        }
    };
});