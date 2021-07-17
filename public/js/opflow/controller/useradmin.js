/**
 * /useradmin.html page.
 */
define(['jquery', 
        'handlebars', 
        'moment',
        'datepicker',
        'opflow/model/users',
        'opflow/model/specialty',  
        'text!opflow/view/useradmin/app-content-header.html', 
    'text!opflow/view/useradmin/list.html',
    'text!opflow/view/location-assignment/list.html' ], 
    function($, hbr, moment, datepicker, users, specialty, template, listTemplate, userLocationTemplate) {

    

    /**
     * Initialize the page.
     * @return void
     */

        var specialties = null;
        var resetPasswordId = null;
        var locationUserId = null;

        var compiledUserLocationTemplate = hbr.compile(userLocationTemplate);

        var init = function() {

            $("#content-app-heading").on("click",
                '#searchButton',
                function() {
                    searchUsersByOption();
                });

            $("#content-app-heading").on("click",
                '#clearButton',
                function() {
                    $("#specialty").val(null);
                    $("#role").val(null);
                    $("#lastName").val(null);
                });

            $('.action-buttons-table').on("click",
                '#new-user-button',
                function() {
                    showNewUserModal();
                });

            $('#add-user-modal').on("click",
                '#save-user-button',
                function() {
                    saveNewUser();
                });

            $('#reset-password-modal').on("click",
                '#change-password-button',
                function() {
                    changePassword(resetPasswordId);
                });

            $('#user-location-modal').on("click",
                '#user-location-button',
                function () {
                    updateUserLocation(locationUserId);
                });

            $('#search-list-target').on('click','.delete-user-button',
                function (e) {
                    e.preventDefault();
                    deleteUser($(this));
                });

            // Event handler to edit card items
            $('#search-list-target').on('click', '.show-edit-item', showEditItem);

            $('#search-list-target').on("click",
                'button.reset-password-button',
                function() {
                    resetPasswordId = $(this).data('user-id'); 
                    showResetPasswordModal();
                });

            $('#search-list-target').on("click",
                'button.user-location-button',
                function () {
                    locationUserId = $(this).data('user-id'); 
                    showUserLocationModal();
                });

            // Asynchronously load and compile the content-app-header template for this page.
            var compiledHeader = hbr.compile(template);
            var context = { opflow: OpFlow };
            $('#content-app-heading').html(compiledHeader(context));

            refreshPage();
        };

        var refreshPage = function () {

            if (specialties == null) {
                //Get list of specialties
                specialty.get(
                    function(data) {
                        specialties = data;
                        populateSpecialtyDropdowns();
                    }
                );
            } else {
                populateSpecialtyDropdowns();
            }

            //Get list of Roles
            populateRoleDropdowns();
        };

        /**
         * Allow administrators to edit a user.
         * @param e
         */
        var showEditItem = function (e) {
            e.preventDefault();
            var $this = $(this);
            var $readRow = $this.parent().parent();
            var $editRow = $readRow.next();
            var userId = $editRow.data('item-id');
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
                    var fname = $editRow.find('.item-edit-fname').val();
                    var lname = $editRow.find('.item-edit-lname').val();
                    var initials = $editRow.find('.item-edit-initials').val();
                    var title = $editRow.find('.item-edit-title').val();
                    var email = $editRow.find('.item-edit-email').val();
                    var cell = $editRow.find('.item-edit-cell').val();
                    var role = $editRow.find('.item-edit-role').val();
                    var specialty = $editRow.find('.item-edit-specialty').val();
                    users.updateUser(userId, fname, lname, initials, title, email, cell, role, specialty, function (data) {
                        searchUsersByOption();
                    });
                })

                // Discard Edits button clicked
                .on('click', '.item-cancel', function (e) {
                    e.preventDefault();
                    $editRow.addClass('hidden');
                    $readRow.removeClass('hidden');
                });
        };

        var deleteUser = function(deleteButton) {
            var confirmDelete = confirm('Delete this user?');

            if (!confirmDelete)
                return;

            var userId = deleteButton.data('user-id');

            users.deleteUser(userId,
                function() {
                    searchUsersByOption();
                });
        };

        var populateSpecialtyDropdowns = function () {
            var $specialtySelects = $('.specialty-select');

            $specialtySelects.empty();
            $specialtySelects.append($('<option value=""></option'));
            $.each(specialties, function (i, specialty) {
                $specialtySelects.append($('<option>',
                    {
                        value: specialty.SpecialtyID,
                        text: specialty.SpecialtyDescription
                    }));
            });

            $.each($specialtySelects, function (i, specialtySelect) {
                var originalValue = $(specialtySelect).data('original-value');
                if (originalValue != '') {
                    $(specialtySelect).val(originalValue);
                }
            });
        };

        var populateRoleDropdowns = function () {
            var roles = window.APP_ROLES_NAMES;
            var $roleSelects = $('.role-select');

            $roleSelects.empty();
            $roleSelects.append($('<option value=""></option'));
            $.each(roles,
                function (i, role) {
                    $roleSelects.append($('<option>',
                        {
                            value: role.RoleID,
                            text: role.RoleName
                        }));
                });

            $.each($roleSelects, function(i, roleSelect) {
                var originalValue = $(roleSelect).data('original-value');
                if (originalValue != '') {
                    $(roleSelect).val(originalValue);
                }
            });
        };

        var showNewUserModal = function () {
            $('#new-user-fname').val('');
            $('#new-user-lname').val('');
            $('#new-user-initials').val('');
            $('#new-user-title').val('');
            $('#new-user-email').val('');
            $('#new-user-phone').val('');
            $('#new-user-role').val('');
            $('#new-user-specialty').val('');
            $('#new-user-password').val('');

            $('#add-user-modal').modal('show');
        };

        var showResetPasswordModal = function () {
            $('#new-password').val('');
            $('#confirm-password').val('');

            $('#reset-password-modal').modal('show');
        };

        var showUserLocationModal = function () {
            $('#user-location-pnl').html('Loading...');
            $('#user-location-modal').modal('show');

            users.locationAssignment(locationUserId, function (data) {
                $('#user-location-pnl').html(compiledUserLocationTemplate(data));
            });
        };

        var searchUsersByOption = function () { //Toss in all parameters and only grab the necessary ones
            var nameSearchText = $('#lastName').val();
            var roleId = $('#role').val();
            var specialtyId = $('#specialty').val();

            users.searchUsersByOption(
                nameSearchText, roleId, specialtyId, function (data) {
                    var compiledListTemplate = hbr.compile(listTemplate);

                    // Insert the compiled app-header-template into the DOM.
                    $('#search-list-target').html(compiledListTemplate(data));

                    // load role & specialty dropdowns in grid
                    refreshPage();
                }
            );
        };

        var checkPassword = function(str) {
            // at least one number, one lowercase and one uppercase letter
            // at least six characters
            var re = /(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[^0-9a-zA-Z]).{6,}/;
            return re.test(str);
        };

        var checkEmail = function(email) {
            var re =
                /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
            return re.test(String(email).toLowerCase());
        };

        var saveNewUser = function() {
            var fname = $('#new-user-fname').val();
            var lname = $('#new-user-lname').val();
            var initials = $('#new-user-initials').val();
            var title = $('#new-user-title').val();
            var email = $('#new-user-email').val();
            var phone = $('#new-user-phone').val();
            var roleId = $('#new-user-role').val();
            var specialtyId = $('#new-user-specialty').val();
            var password = $('#new-user-password').val();

            if (!checkPassword(password)) {
                alert(
                    'Password must be at least 6 characters, contain one number, one lowercase letter, one uppercase letter, and one special character');
                return;
            }

            if (!checkEmail(email)) {
                alert(
                    'Email is invalid');
                return;
            }

            users.createUser(fname,
                lname,
                initials,
                title,
                email,
                phone,
                roleId,
                specialtyId,
                password,
                function(data) {
                    $('#add-user-modal').modal('hide');

                    // refresh user table as appropriate
                    searchUsersByOption();
                },
                function(data) {
                    if (data.status == 409) {
                        alert('User already exists in OpFlow');
                    } else {
                        alert('An error occurred.');
                    }
                });
        };

        var changePassword = function(userId) {
            var password = $('#new-password').val();
            var confirm = $('#confirm-password').val();

            if (!checkPassword(password)) {
                alert(
                    'Password must be at least 6 characters, contain one number, one lowercase letter, one uppercase letter, and one special character');
                return;
            }

            users.resetPassword(userId,
                password,
                confirm,
                function() {
                    $('#reset-password-modal').modal('hide');

                    alert('Password changed successfully.');

                    // refresh user table as appropriate
                    searchUsersByOption();
                });
        };

        var updateUserLocation = function (userId) {
            var locations = new Array();
            $.each($('.location-row'), function (idx, dom) {
                var $row = $(dom);
                if ($row.find('.location-toggle').is(':checked')) {
                    locations.push($row.data('item-id'));
                }
            });

            if (locations.length == 0) {
                alert('No locations selected');
                return;
            }

            $('#user-location-modal').modal('hide');
            users.updateLocationAssignment(userId, locations, function (data) {
                // refresh user table as appropriate
                searchUsersByOption();
            });
        };

    // Initialize the page.
    init();

    // Public API
    return {};
});