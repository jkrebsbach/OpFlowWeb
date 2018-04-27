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

    function searchUsersByOption(nameSearchText, roleId, specialtyId){ //Toss in all parameters and only grab the necessary ones
        users.searchUsersByOption(
            nameSearchText, roleId, specialtyId, function (data) {
                var compiledListTemplate = hbr.compile(listTemplate);

                // Insert the compiled app-header-template into the DOM.
                $('#search-list-target').html(compiledListTemplate(data));
            }
        );
    };

    function populateSpecialtyDropdown(data){
        $('#specialty').empty();
        $('#specialty').append($('<option value=""></option'));
        $.each(data, function (i, item) {
            $('#specialty').append($('<option>', { 
                value: item.SpecialtyID,
                text : item.SpecialtyDescription
            }));
        });
    }

    function populateRoleDropdown(data){
        $('#role').empty();
        $('#role').append($('<option value=""></option'));
        $.each(data, function (i, item) {
            $('#role').append($('<option>', { 
                value: item.RoleID,
                text : item.RoleName
            }));
        });
    }

    // Initialize the page.
    init();

    // Public API
    return {};
});