/**
 * /useradmin.html page.
 */
define(['jquery', 
        'handlebars', 
        'moment',
        'datepicker',
        'opflow/model/users',
        'opflow/model/room',  
        'text!opflow/view/roomadmin/app-content-header.html', 
        'text!opflow/view/roomadmin/list.html' ], 
    function($, hbr, moment, datepicker, users, room, template, listTemplate) {

    
    var groups = null;
    var types = null;
    /**
     * Initialize the page.
     * @return void
     */
        var init = function () {

            // Admin users only
            if (OpFlow.AuthorizedUser.RoleType != 'Admin') {
                window.location = '/Home.html';   
            }

            $("#content-app-heading").on("click", '#searchButton', function () {
                searchRoomsByGroupOrType();
            });

            $("#content-app-heading").on("click", '#clearButton', function(){
                $("#group").val(null);
            });

            $('.action-buttons-table').on("click", '#new-room-button', function () {
                showNewRoomModal();
            });

            $('#add-room-modal').on("click", '#save-room-button', function () {
                saveNewRoom();
            });

            $('#search-list-target').on("click", 'i.delete-room-button', function () {
                deleteRoom($(this));
            });

            // Event handler to edit card items
            $('#search-list-target').on('click', '.show-edit-item', showEditItem);

            // Asynchronously load and compile the content-app-header template for this page.
            var compiledHeader = hbr.compile(template);
            var context = { opflow: OpFlow };
            $('#content-app-heading').html(compiledHeader(context));

            refreshPage();
        }

        var refreshPage = function () {

            if (groups == null) {
                //Get list of groups
                room.getGroups(
                    function(data) {
                        groups = data;
                        populateGroupDropdown();
                    }
                );
            }
            if (types == null) {
                //Get list of types
                room.getTypes(
                    function(data) {
                        types = data;
                        populateTypeDropdown();
                    }
                );
            }


        }

        /**
         * Allow administrators to edit a user.
         * @param e
         */
        var showEditItem = function (e) {
            e.preventDefault();
            var $this = $(this);
            var $readRow = $this.parent().parent();
            var $editRow = $readRow.next();
            var roomId = $editRow.data('item-id');
            $readRow.addClass('hidden');
            $editRow
                .removeClass('hidden')

                // Save Item button clicked
                .on('click', '.item-save', function (e) {

                    // Update the user interface
                    e.preventDefault();
                    $editRow.addClass('hidden');
                    $readRow.removeClass('hidden');

                    // Persist the changes to the database.
                    var roomType = $editRow.find('.item-edit-roomType').val();
                    var roomGroup = $editRow.find('.item-edit-roomGroup').val();
                    var roomDescription = $editRow.find('.item-edit-roomDescription').val();
                    room.editRoom(roomId, roomDescription, roomType, roomGroup, function (data) {
                        searchRoomsByGroupOrType();
                    });
                })

                // Discard Edits button clicked
                .on('click', '.item-cancel', function (e) {
                    e.preventDefault();
                    $editRow.addClass('hidden');
                    $readRow.removeClass('hidden');
                });
        };

        var deleteUser = function (deleteButton) {
            var confirmDelete = confirm('Delete this room?');

            if (!confirmDelete)
                return;

            var roomId = deleteButton.data('room-id');

            room.deleteRoom(roomId, function () {
                searchRoomsByGroupOrType();
            });
            
        }

        var searchRoomsByGroupOrType = function () { //Toss in all parameters and only grab the necessary ones
            var groupId = $('#group').val();
            var typeId = $('#group').val();

            // console.log(types);
            // console.log(groups);

            room.get(
                groupId, typeId, function (data) {
                    console.log(data);
                    console.log(groups);
                    console.log(types);
                    var context = {
                        Rooms: data,
                        Groups: groups,
                        Types: types
                    };
                    var compiledListTemplate = hbr.compile(listTemplate);

                    // Insert the compiled app-header-template into the DOM.
                    $('#search-list-target').html(compiledListTemplate(context));

                    // load role & specialty dropdowns in grid
                    refreshPage();
                }
            );
        };

        var populateGroupDropdown = function () {
            var $groupSelects = $('.group-select');

            $groupSelects.empty();
            $groupSelects.append($('<option value=""></option'));
            $.each(groups, function (i, group) {
                $groupSelects.append($('<option>',
                    {
                        value: group.RoomGroupID,
                        text: group.RoomGroupDescription
                    }));
            });

            $.each($groupSelects, function (i, groupSelects) {
                var originalValue = $(groupSelects).data('original-value');
                if (originalValue != '') {
                    $(groupSelects).val(originalValue);
                }
            });
        };

        var populateTypeDropdown = function () {
            var $typeSelects = $('.type-select');

            $typeSelects.empty();
            $typeSelects.append($('<option value=""></option'));
            $.each(types, function (i, type) {
                $typeSelects.append($('<option>',
                    {
                        value: type.RoomTypeID,
                        text: type.RoomTypeDescription
                    }));
            });

            $.each($typeSelects, function (i, typeSelects) {
                var originalValue = $(typeSelects).data('original-value');
                if (originalValue != '') {
                    $(typeSelects).val(originalValue);
                }
            });
        };

        var showNewRoomModal = function () {
            $('#new-room-id').val('');
            $('#new-room-description').val('');
            $('#new-room-type').val('');
            $('#new-user-group').val('');


            $('#add-room-modal').modal('show');
        };

        var saveNewRoom = function() {
            var roomDescription = $('#new-room-description').val();
            var roomType = $('#new-room-type').val();
            var roomGroup = $('#new-room-group').val();

            room.createRoom(roomDescription, roomType, roomGroup, function (data) {
                $('#add-room-modal').modal('hide');

                // refresh user table as appropriate
                searchRoomsByGroupOrType();
            });
        }

    // Initialize the page.
    init();

    // Public API
    return {};
});