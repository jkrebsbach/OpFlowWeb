/**
 * /room.html page.
 */
define([
    'jquery',
    'handlebars',
    'opflow/model/cards',
    'opflow/model/room',
    'opflow/model/item',
    'text!opflow/view/room-setup/app-content-header.html',
    'opflow/controller/room-setup-partial'
], function($, hbr, cards, room, items, headerTemplate, roomSetupPartial) {

    /*******************************************************************************************************************
     * PRIVATE MEMBERS
     ******************************************************************************************************************/

    // Declare and initialize a default value for roomSetupId.
    var roomSetupId = null;

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Get the roomSetupId from the URL Query String.
        var roomSetupIdQueryParameterValue = getParameterByName('roomSetupId');
        if (roomSetupIdQueryParameterValue != null) {
            roomSetupId = roomSetupIdQueryParameterValue;
        }

        // Asynchronously load and compile the handlebars templates for this page.
        var compiledHeader = hbr.compile(headerTemplate);

        // Display the Room Setup Partial for the current roomSetupId.
        roomSetupPartial.showRoomSetup(roomSetupId, false, function(context) {

            if (context.RoomSetup == null) {
                context.RoomSetup = { SetupName: 'New Room Setup' };
            }

            // Insert the compiled app-header-template into the DOM.
            $('#content-app-heading').html(compiledHeader(context));

            $('#room-type').val(context.RoomSetup.RoomTypeID);
            $('#bed-orientation').val(context.RoomSetup.BedOrientationID);
            $('#laterality').val(context.RoomSetup.LateralityID);
            $('#arm-leg-position').val(context.RoomSetup.PatientExtremityPositionID);
            
            // Register event handlers for manipulating Room Setup
            registerEventHandlers();

            refreshSetupItemsPanel();
        });
    };

    /**
     * Calls the API to persist the room setup.
     * @param roomSetupModel
     * @param successCallback
     * @private
     */
    var updateRoomSetup = function(roomSetupModel)
    {
        roomSetupModel.RoomTypeID = $('#room-type').val();
        roomSetupModel.SetupName = $('#setup-name').val();
        room.updateSetup(
            roomSetupId,
            roomSetupModel,
            function (data) {
                if (roomSetupId == null) {
                    roomSetupId = data;
                    var cardId = getParameterByName('cardId');
                    if (cardId == null) {
                        window.location = '/room-setup.html?roomSetupId=' + roomSetupId;
                    } else {
                        cards.assignRoomSetup(cardId, roomSetupId, function(data) {
                            window.location = '/card.html?cardId=' + cardId;
                        }); 
                    }
                } else {
                    location.reload();
                }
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

        $contentAppHeading.on('click', '#edit-name-link', function(e) {
            e.preventDefault();
            $('#edit-name-modal').modal('show');
        });

        $setupTarget.on('change', '.setup-equipment-position', function() {
            roomSetupPartial.refreshPatientPositionPlaceholders();
        });

        // Event handler for Save Room Setup button
        $('#save-room-setup-btn').on('click', function(e) {
            updateRoomSetup(roomSetupPartial.getRoomSetupModelFromCurrentUiState());
        });

        // Event handler for Remove Setup Equipment and Remove Setup Item buttons
        $setupTarget.on('click', '.remove-equipment-item,.remove-setup-item,.remove-staff-position', function(e) {
            e.preventDefault();
            $(this).closest('tr').remove();
        });

        // Event handler for Remove Setup Equipment and Remove Setup Item buttons
        $setupTarget.on('click', '.remove-setup-image', function (e) {
            e.preventDefault();
            var proceed = confirm('Delete selected image?');

            if (!proceed)
                return;

            var roomSetupId = $(this).data('id');
            room.deleteRoomSetupImage(roomSetupId, function (data) {
                button.closest('tr').remove();
            });
        });

        // Event handler for Remove Setup Equipment and Remove Setup Item buttons
        $setupTarget.on('click', '.update-setup-image', function (e) {
            e.preventDefault();

            var roomSetupId = $(this).data('id');
            var label = $(this).closest('tr').find('.room-setup-label').val();

            room.updateRoomSetupImage(roomSetupId, label, function (data) {
                alert('Label updated successful');
            });
        });

        $setupTarget.on('click', '#add-setup-image', function(e) {
            e.preventDefault();

            uploadImage($(this));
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

            // Update the labels around the room table.
            roomSetupPartial.refreshPatientPositionPlaceholders();
        });

        // Event handler for Add New Staff Position
        $setupTarget.on('click', '#add-staff-position', function (e) {
            e.preventDefault();
            var $this = $(this);
            var $selectedItem = $('#new-setup-staff-position').find(':selected');
            var context = {
                PositionDescription: $selectedItem.text(),
                StaffPosition: $selectedItem.val(),
                StaffRole: $('#new-setup-staff-role').find(':selected').text(),
                RoleID: $('#new-setup-staff-role').val(),
                RoomSetupStaffID: ''
            };
            // Add a new row to the table.
            // TODO: Add caching so that the Handlebars template is not compiled more than once.
            var templateSource = $('#create-staff-position').html();
            var template = hbr.compile(templateSource);
            $this.closest('table').find('tbody').append(template(context));

            // Update the labels around the room table.
            roomSetupPartial.refreshPatientPositionPlaceholders();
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
            roomSetupPartial.updateBedOrientationImage($(this).val());
        });

        // Update arm/leg posotion image
        $contentAppHeading.on('change', '#arm-leg-position', function() {
            updateArmLegPositionImage();
        });

        // Show / hide Setup Items panel based on room type.
        $contentAppHeading.on('change', '#room-type', function() {
            refreshSetupItemsPanel();
        });

        $('#save-name-btn').on('click', function(e) {
            $contentAppHeading.find('#edit-name-link').text($('#room-setup-name').val());
            updateRoomSetup(roomSetupPartial.getRoomSetupModelFromCurrentUiState());
        });
    };

    var uploadImage = function() {

        if (roomSetupId == null) {
            alert('Please save room setup before adding images');
            return;
        }

        var fileSource = $('#room-setup-image-upload')[0];
        var label = $('#new-image-label').val();

        if (fileSource.files.length == 0) {
            alert('Please select an image to attach');
            return;
        }

        var file = fileSource.files[0];

        var formData = new FormData();
        formData.append('filename', file, file.name);

        // insert new smart phrase
        room.newRoomSetupImage(roomSetupId,
            label,
            formData,
            function(data) {
                // success
                window.location.reload(true);
            });
    }

    /**
     * Update the arm-leg-position-image based on the current selection of the arm-leg-position select box.
     */
    var updateArmLegPositionImage = function()
    {
        $('#arm-leg-position-image').prop('src', '/img/arm_leg_positions/' + $('#arm-leg-position').val() + '.png');
    };

    var refreshSetupItemsPanel = function()
    {
        if ($('#room-type option:selected').text() == 'OR') {
            $('#setup-items-panel').hide();
        } else {
            $('#setup-items-panel').show();
        }
    };

    // Initialize the page.
    init();

    /*******************************************************************************************************************
     * PUBLIC MEMBERS
     ******************************************************************************************************************/

    // Public API
    return {
    };
});