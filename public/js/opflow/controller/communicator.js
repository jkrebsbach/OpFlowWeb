/**
 * /cards.html page.
 */
define(['jquery', 'opflow/model/communicator', 'handlebars', 'text!opflow/view/communicator/app-content-header.html'], function($, communicator, hbr, template) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(template);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader);
        console.log("hi");

        getListOfSurgeryConversations();
        
        $("#createMessage").click(function(){
            $("#addNewConversation").modal();
            getListOfUsers();
        });

        $("#appendConversation").click(function() {
            var conversationPartnerName = $("#listOfAllUsers").children("option").filter(":selected").text();
            appendNewConversation(conversationPartnerName);
        });
        
        //This click event is created to make all list items "dropdownable"
        $(".list-group").on('click', '.list-group-item', function(){
                if($(this).children("span").hasClass("pull-right icon-arrow-right")){
                    $(this).children("span").removeClass("pull-right icon-arrow-right").addClass("pull-right icon-arrow-down");
                }
                else{
                    $(this).children("span").removeClass("pull-right icon-arrow-down").addClass("pull-right icon-arrow-right");
                }
                $(this).next(".panelly").slideToggle(function(){
                    var check = $(this).is(':hidden');
                    if (check) {
                        console.log('up');
                    } else {
                        console.log('down');
                    }
                });
        });
    };

    function getListOfSurgeryConversations(){
        //alert(locationId);
        //First we have to do another API call to get the patientInfo.
        var url = `/api/message/groups`;
        $.ajax
        ({
            url : 'https://opflowservice.azurewebsites.net' + url,
            type : 'GET',
            dataType : 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success : function(data) {
                populatePrivateConversations(data);
            },
            error: function (xhr, ajaxOptions, thrownError) {
                var errMsg = '';
                var textReponse = JSON.parse(xhr.responseText);
                var textReponseText = textReponse.Message;
                errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
           
            }
        });
    }

    function getListOfUsers(){
        //alert(locationId);
        //First we have to do another API call to get the patientInfo.
        var url = `/api/User/SearchUsers`;
        $.ajax
        ({
            url : 'https://opflowservice.azurewebsites.net' + url,
            type : 'GET',
            dataType : 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success : function(data) {
                populateListOfUsers(data);
            },
            error: function (xhr, ajaxOptions, thrownError) {
                var errMsg = '';
                var textReponse = JSON.parse(xhr.responseText);
                var textReponseText = textReponse.Message;
                errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
           
            }
        });
    }

    function populatePrivateConversations(data){
        $.each(data, function (i, item) {
            if((item.CommunicationTargetName).includes("SURGERY:")){
                $('#listOfSurgeryConversations').append($('<div class="list-group-item" href="" style="background-color: #5ab39f; height: 40px"><span class="pull-right icon-arrow-right"></span><div><b><i>'+ item.CommunicationTargetName +'</i></b></div></div><div class="panelly" style="display: none;"><span class="fa-stack fa-1x"><i class="fa fa-comment-o fa-stack-2x"></i><span  class="fa fa-stack-1x">YP</span></span><span style="text-align:center">Do we get the device for this case</span><br><span class="fa-stack fa-1x"><i class="fa fa-comment-o fa-stack-2x"></i><span  class="fa fa-stack-1x">DR</span></span><span style="text-align:center">Yes, its at the front desk</span><br><br><div class="input-group"><input class="form-control" type="text" placeholder="Send Message..."><span class="input-group-btn"><button class="btn btn-default" type="button">SEND</button></span></div></div>'));
            }
            else{
                $('#listOfPrivateConversations').append($('<div class="list-group-item" href="" style="background-color: #7fb4e1; height: 40px"><span class="pull-right icon-arrow-right"></span><div><b><i>'+ item.CommunicationTargetName +'</i></b></div></div><div class="panelly" style="display: none;"><span class="fa-stack fa-1x"><i class="fa fa-comment-o fa-stack-2x"></i><span  class="fa fa-stack-1x">YP</span></span><span style="text-align:center">Do we get the device for this case</span><br><span class="fa-stack fa-1x"><i class="fa fa-comment-o fa-stack-2x"></i><span  class="fa fa-stack-1x">DR</span></span><span style="text-align:center">Yes, its at the front desk</span><br><br><div class="input-group"><input class="form-control" type="text" placeholder="Send Message..."><span class="input-group-btn"><button class="btn btn-default" type="button">SEND</button></span></div></div>'));
            }
        });
    }

    function populateListOfUsers(data) {
        console.log(data);
        var roleName;
        $('#listOfAllUsers').empty();
        $.each(data, function (i, item) {
            if(item.RoleID == "1"){
                roleName = "Surgeon";
            }
            else if(item.RoleID == "2"){
                roleName = "Circulator";
            }
            else if(item.RoleID == "3"){
                roleName = "Scrub Tech";
            }
            else if(item.RoleID == "4"){
                roleName = "CRNA";
            }
            else if(item.RoleID == "5"){
                roleName = "PA";
            }
            else if(item.RoleID == "7"){
                roleName = "Front Desk";
            }
            else if(item.RoleID == "8"){
                roleName = "Scheduler";
            }
            else if(item.RoleID == "9"){
                roleName = "Administration";
            }
            else if(item.RoleID == "10"){
                roleName = "Representative";
            }
            else if(item.RoleID == "11"){
                roleName = "Anesthesiologist";
            }
            else{
                roleName = "Error Finding Role";
            }
            $('#listOfAllUsers').append($('<option>', { 
                value: item.UserID,
                text : roleName + ': ' + item.LastName + ', ' + item.FirstName
            }));
        });
    }

    function appendNewConversation(name){
        $('#listOfPrivateConversations').append($('<div class="list-group-item" href="" style="background-color: #7fb4e1; height: 40px"><span class="pull-right icon-arrow-right"></span><div><b><i>'+ name +'</i></b></div></div><div class="panelly" style="display: none;"><span class="fa-stack fa-1x"><i class="fa fa-comment-o fa-stack-2x"></i><span  class="fa fa-stack-1x">YP</span></span><span style="text-align:center">Do we get the device for this case</span><br><span class="fa-stack fa-1x"><i class="fa fa-comment-o fa-stack-2x"></i><span  class="fa fa-stack-1x">DR</span></span><span style="text-align:center">Yes, its at the front desk</span><br><br><div class="input-group"><input class="form-control" type="text" placeholder="Send Message..."><span class="input-group-btn"><button class="btn btn-default" type="button">SEND</button></span></div></div>'))
    }

    // Initialize the page.
    init();

    // Public API
    return {};

});