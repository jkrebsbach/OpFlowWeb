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
        'text!opflow/view/useradmin/list.html' ], 
    function($, hbr, moment, datepicker, users, specialty, template, listTemplate) {

    

    /**
     * Initialize the page.
     * @return void
     */

        var specialties = null;
        var resetPasswordId = null;

        var init = function() {

            $("#content-app-heading").on("click", '#searchButton', function () {
                searchUsersByOption();
            });

            $("#content-app-heading").on("click", '#clearButton', function(){
                $("#specialty").val(null);
                $("#role").val(null);
                $("#lastName").val(null);
            });

            $('.action-buttons-table').on("click", '#new-user-button', function () {
                showNewUserModal();
            });

            $('#add-user-modal').on("click", '#save-user-button', function () {
                saveNewUser();
            });

            $('#reset-password-modal').on("click", '#change-password-button', function () {
                changePassword(resetPasswordId);
            });

            $('#search-list-target').on("click", 'i.delete-user-button', function () {
                deleteUser($(this));
            });

            $('#search-list-target').on("click", 'button.reset-password-button', function () {
                resetPasswordId = $(this).data('user-id'); //Have to store this as global for now...
                showResetPasswordModal();
            });
        
            refreshPage();
        }

        var refreshPage = function () {
            // Asynchronously load and compile the content-app-header template for this page.
            var compiledHeader = hbr.compile(template);
            var context = { opflow: OpFlow };
            $('#content-app-heading').html(compiledHeader(context));


            //Get list of specialties
            specialty.get(
                function (data) {
                    specialties = data;
                    populateSpecialtyDropdowns();
                }
            );

            //Get list of Roles
            populateRoleDropdowns();
        };

        var deleteUser = function (deleteButton) {
            var confirmDelete = confirm('Delete this user?');

            if (!confirmDelete)
                return;

            var userId = deleteButton.data('user-id');

            users.deleteUser(userId, function () {
                searchUsersByOption();
            });
            
        }

        var populateSpecialtyDropdowns = function () {
            $('.specialty-select').empty();
            $('.specialty-select').append($('<option value=""></option'));
            $.each(specialties, function (i, specialty) {
                $('.specialty-select').append($('<option>',
                    {
                        value: specialty.SpecialtyID,
                        text: specialty.SpecialtyDescription
                    }));
            });
        };

        var populateRoleDropdowns = function () {
            var roles = window.APP_ROLES_NAMES;
            $('.role-select').empty();
            $('.role-select').append($('<option value=""></option'));
            $.each(roles,
                function (i, role) {
                    $('.role-select').append($('<option>',
                        {
                            value: role.RoleID,
                            text: role.RoleName
                        }));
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

        var searchUsersByOption = function () { //Toss in all parameters and only grab the necessary ones
            var nameSearchText = $('#lastName').val();
            var roleId = $('#role').val();
            var specialtyId = $('#specialty').val();

            users.searchUsersByOption(
                nameSearchText, roleId, specialtyId, function (data) {
                    var compiledListTemplate = hbr.compile(listTemplate);

                    // Insert the compiled app-header-template into the DOM.
                    $('#search-list-target').html(compiledListTemplate(data));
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
            var re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
            return re.test(String(email).toLowerCase());
        }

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

            users.createUser(fname, lname, initials, title, email, phone, roleId, specialtyId, password, function (data) {
                $('#add-user-modal').modal('hide');

                // refresh user table as appropriate
                searchUsersByOption();
            });
        }

        var changePassword = function(userId) {
            var password = $('#new-password').val();
            var confirm = $('#confirm-password').val();

            if (!checkPassword(password)) {
                alert(
                    'Password must be at least 6 characters, contain one number, one lowercase letter, one uppercase letter, and one special character');
                return;
            }

            users.resetPassword(userId, password, confirm, function () {
                $('#reset-password-modal').modal('hide');

                alert('Password changed successfully.');

                // refresh user table as appropriate
                searchUsersByOption();
            });
        }

    // Initialize the page.
    init();

    // Public API
    return {};
});