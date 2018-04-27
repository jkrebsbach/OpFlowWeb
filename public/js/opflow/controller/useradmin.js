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


    var init = function() {

        $("#content-app-heading").on("click", '#searchButton', function () {
            searchUsersByOption($('#lastName').val(), $('#role').val(), $('#specialty').val());
        });

        $("#content-app-heading").on("click", '#clearButton', function(){
            $("#specialty").val(null);
            $("#role").val(null);
            $("#lastName").val(null);
        });

        $('.action-buttons-table').on("click", '#new-user-button', function () {
            saveNewUser();
        });

        $('#add-user-modal').on("click", '#add-user-button', function () {
            showNewUserModal();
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
                populateSpecialtyDropdown(data);
            }
        );

        //Get list of Roles
        populateRoleDropdown(window.APP_ROLES_NAMES);
    };

        var showNewUserModal = function () {
            $('#add-user-modal').modal('show');
    };

    var searchUsersByOption = function(nameSearchText, roleId, specialtyId){ //Toss in all parameters and only grab the necessary ones
        users.searchUsersByOption(
            nameSearchText, roleId, specialtyId, function (data) {
                var compiledListTemplate = hbr.compile(listTemplate);

                // Insert the compiled app-header-template into the DOM.
                $('#search-list-target').html(compiledListTemplate(data));
            }
        );
    };

    var populateSpecialtyDropdown = function(data) {
        $('#specialty').empty();
        $('#specialty').append($('<option value=""></option'));
        $.each(data,
            function(i, item) {
                $('#specialty').append($('<option>',
                    {
                        value: item.SpecialtyID,
                        text: item.SpecialtyDescription
                    }));
            });
    };

    var populateRoleDropdown = function (data){
        $('#role').empty();
        $('#role').append($('<option value=""></option'));
        $.each(data, function (i, item) {
            $('#role').append($('<option>', { 
                value: item.RoleID,
                text : item.RoleName
            }));
        });
    }

    var saveNewUser = function() {
        var fname = $('#new-user-fname').val();
        var lname = $('#new-user-lname').val();
        var initials = $('#new-user-initials').val();
        var title = $('#new-user-title').val();
        var email = $('#new-user-email').val();
        var phone = $('#new-user-phone').val();
        var role = $('#new-user-role').val();
        var specialty = $('#new-user-specialty').val();
        var password = $('#new-user-password').val();

        users.createUser(fname, lname, initials, title, email, phone, role, specialty, password,function(data) {

            });
    }

    // Initialize the page.
    init();

    // Public API
    return {};
});