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


    var option = "";
    var roleList = new Array();
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(template);
        var context = { opflow: OpFlow };
        var compiledListTemplate = hbr.compile(listTemplate);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader(context));
        $('#search-list-target').html(compiledListTemplate);

        
        //Get list of specialties
        specialty.get(
            function(data){
                populateSpecialtyDropdown(data);
            }
        );

        //Get list of Roles
        populateRoleDropdown(window.APP_ROLES_NAMES);

        //Place them in a table to be grabbed later
        $.each(window.APP_ROLES_NAMES, function(i, item){
            var id = item.RoleID;
            var name = item.RoleName;
            roleList[i] = [ id, name ];
            console.log(roleList[i]);
        });




        $('#specialty').focusin(function (){
            option = "searchSpecialty";
            $("#lastName").prop("disabled", true);
            $("#role").prop("disabled", true);
        });

        $('#specialty').focusout(function (){
            //if surgeonName is set to blank (or first element), reenable
            if($("select[id='specialty']")[0].selectedIndex == 0){
                searchOption = "searchName";
                $("#lastName").prop("disabled", false);
                $("#role").prop("disabled", false);
            }
        });

        $('#role').focusin(function (){
            option = "searchRole";
            $("#lastName").prop("disabled", true);
            $("#specialty").prop("disabled", true);
        });

        $('#role').focusout(function (){
            //if surgeonName is set to blank (or first element), reenable
            if($("select[id='role']")[0].selectedIndex == 0){
                searchOption = "searchName";
                $("#lastName").prop("disabled", false);
                $("#specialty").prop("disabled", false);
            }
        });

        $('#lastName').focusin(function (){
            option = "searchName";
            $("#role").prop("disabled", true);
            $("#specialty").prop("disabled", true);
        });

        $('#lastName').focusout(function (){
            //if surgeonName is set to blank (or first element), reenable
            if( $(this).val().length === 0 ) {
                searchOption = "searchName";
                $("#role").prop("disabled", false);
                $("#specialty").prop("disabled", false);
            }
        });

        
        $( "#searchButton" ).on( "click", function(){
            if(option = "searchName"){
                searchUsersByOption($('#lastName').val(),null,null);
            }
            else if(option = "searchRole"){
                searchUsersByOption(null,$('#role').val(),null);
            }
            else if(option = "searchSpecialty"){
                searchUsersByOption(null,null,$('#specialty').val())
            }
        });

        $( "#clearButton" ).on( "click", function(){
            $("#specialty").val(null);
            $("#role").val(null);
            $("#lastName").val(null);
            $("#role").prop("disabled", false);
            $("#specialty").prop("disabled", false);
            $("#lastName").prop("disabled", false);
        });

    }

    function searchUsersByOption(nameSearchText, roleId, specialtyId){ //Toss in all parameters and only grab the necessary ones
        if(option == "searchName"){
            users.searchUsersByOption(
                nameSearchText,
                null,
                null,
                function(data){
                    $('#listBody').empty();
                    var roleName;
                    $.each(data, function(i, item){
                        $.each(roleList, function(j, item2){
                            if(item.RoleID == roleList[j][0]){
                                roleName = roleList[j][1];
                            }
                        });
                        $('#listBody').append('<tr><td><div class="row"><div class="col col-1 col-lg-1">' + item.FirstName + '</div><div class="col col-1 col-lg-1">' + item.LastName + '</div><div class="col col-1 col-lg-1">' + item.Initials + '</div><div class="col col-1 col-lg-1"><select><option>' + item.Title + '</option></select></div><div class="col col-2 col-lg-2">' + item.Email + '</div><div class="col col-1 col-lg-1">' + item.CellPhone + '</div><div class="col col-1 col-lg-1"><select><option>' + roleName + '</option></select></div><div class="col col-1 col-lg-1">' + item.Specialty + '</div><div class="col col-1 col-lg-1"><button class="btn btn-info" id="reset-id-' + item.UserID + '">Reset</button></div><div class="col col-1 col-lg-1"><i id="delete-id-' + item.UserID + '" class="fa fa-trash-o" style="font-size: 20px"></i></div></div></td></tr>');
                    });
                }
            );
        }

        else if(option == "searchRole"){
            users.searchUsersByOption(
                null,
                roleId,
                null,
                function(data){
                    $('#listBody').empty();
                    var roleName;
                    $.each(data, function(i, item){
                        $.each(roleList, function(j, item2){
                            if(item.RoleID == roleList[j][0]){
                                roleName = roleList[j][1];
                            }
                        });
                        $('#listBody').append('<tr><td><div class="row"><div class="col col-1 col-lg-1">' + item.FirstName + '</div><div class="col col-1 col-lg-1">' + item.LastName + '</div><div class="col col-1 col-lg-1">' + item.Initials + '</div><div class="col col-1 col-lg-1"><select><option>' + item.Title + '</option></select></div><div class="col col-2 col-lg-2">' + item.Email + '</div><div class="col col-1 col-lg-1">' + item.CellPhone + '</div><div class="col col-1 col-lg-1"><select><option>' + roleName + '</option></select></div><div class="col col-1 col-lg-1">' + item.Specialty + '</div><div class="col col-1 col-lg-1"><button class="btn btn-info" id="reset-id-' + item.UserID + '">Reset</button></div><div class="col col-1 col-lg-1"><i id="delete-id-' + item.UserID + '" class="fa fa-trash-o" style="font-size: 20px"></i></div></div></td></tr>');
                    });
                }
            );
        }
        else if(option == "searchSpecialty"){
            users.searchUsersByOption(
                null,
                null,
                specialtyId,
                function(data){
                    $('#listBody').empty();
                    var roleName;
                    $.each(data, function(i, item){
                        $.each(roleList, function(j, item2){
                            if(item.RoleID == roleList[j][0]){
                                roleName = roleList[j][1];
                            }
                        });
                        $('#listBody').append('<tr><td><div class="row"><div class="col col-1 col-lg-1">' + item.FirstName + '</div><div class="col col-1 col-lg-1">' + item.LastName + '</div><div class="col col-1 col-lg-1">' + item.Initials + '</div><div class="col col-1 col-lg-1"><select><option>' + item.Title + '</option></select></div><div class="col col-2 col-lg-2">' + item.Email + '</div><div class="col col-1 col-lg-1">' + item.CellPhone + '</div><div class="col col-1 col-lg-1"><select><option>' + roleName + '</option></select></div><div class="col col-1 col-lg-1">' + item.Specialty + '</div><div class="col col-1 col-lg-1"><button class="btn btn-info" id="reset-id-' + item.UserID + '">Reset</button></div><div class="col col-1 col-lg-1"><i id="delete-id-' + item.UserID + '" class="fa fa-trash-o" style="font-size: 20px"></i></div></div></td></tr>');
                    });
                }
            );
        }
    }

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