/**
 * /cards.html page.
 */
define(['jquery', 
        'opflow/model/communicator',
        'opflow/model/surgery',
        'handlebars', 
        'text!opflow/view/communicator/app-content-header.html'], 
        function($, communicator, surgery, hbr, template) {

    var refreshFlag = false; //Set refresh to differentiate first call vs 20 second refreshes
    var numberOfConversations; //Number of conversations, used to check if a new conversation came across on refresh
    var arrayOfLatestInsertTimestamps;
    var arrayOfCommunicationIDs = new Array();
    var currentUser;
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

        whoAmI();

        $(document).on('click','.input-group-btn',function(){
            var conversationId = $(this).parent().parent().attr('id');
            //console.log(conversationId);
            console.log("Conversation being sent to ID: " + arrayOfCommunicationIDs[conversationId]); //This will output either SurgeryID or CommunicationUserID
            //As an extra check, let's make sure it has the name "SURGERY: " before we send in the surgeryID
            var messageField = $(this).siblings('input').val(); //get the message text
            $(this).siblings('input').val(''); //clear out the message text
            var locationOfMessage = $(this).parent().parent().prev().text();
            if(locationOfMessage.includes("SURGERY: ")){
                communicator.sendSurgeryMessage(arrayOfCommunicationIDs[conversationId], messageField,
                    function () {       //Success callback
                        alert("Surgery Group Message Sent to " + locationOfMessage);
                        refreshFlag = true;
                        getListOfSurgeryConversations();
                    });
            }
            else{
                communicator.sendPrivateMessage(arrayOfCommunicationIDs[conversationId], messageField,
                    function () {       //Success callback
                        alert("Private Message Sent to " + locationOfMessage);
                        refreshFlag = true;
                        getListOfSurgeryConversations();
                    });
            }

        });

        $("#appendConversation").click(function() {
            var conversationPartnerNameFullName = $("#listOfAllUsers").children("option").filter(":selected").text();
            var conversationPartnerName = conversationPartnerNameFullName.split(',');
            var communicationUserId = $("#listOfAllUsers").children("option").filter(":selected").val();
            appendNewConversation(conversationPartnerName[0], communicationUserId);
        });

        window.setInterval(function(){
            refreshFlag = true;
            getListOfSurgeryConversations();
          }, 20000);
        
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
                        //console.log('up');
                    } else {
                        //console.log('down');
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
                if(refreshFlag == true){ //This only happens on refreshes
                    console.log("refreshed");
                    if(numberOfConversations != data.length){
                        numberOfConversations = data.length;
                        //console.log(data[data.length-1]);
                        $('#listOfPrivateConversations').html($(''));
                        $('#listOfSurgeryConversations').html($(''));
                        populatePrivateConversations(data);
                        //appendSingleNewConversation(data); //This will append the last conversation added to the array
                    }
                    else{
                        populatePrivateConversationsRefresh(data);
                    }
                }
                else{ //happens once, on page load
                    numberOfConversations = data.length;
                    arrayOfLatestInsertTimestamps = new Array(data.length); //create the array to store timestamps
                    populatePrivateConversations(data);
                }
                
            },
            error: function (xhr, ajaxOptions, thrownError) {
                var errMsg = '';
                var textReponse = JSON.parse(xhr.responseText);
                var textReponseText = textReponse.Message;
                errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
           
            }
        });
    }

    function whoAmI(){
        //alert(locationId);
        //First we have to do another API call to get the patientInfo.
        var url = `/api/user/authorizedUser`;
        $.ajax
        ({
            url : 'https://opflowservice.azurewebsites.net' + url,
            type : 'GET',
            dataType : 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success : function(data) {
                currentUser = data.UserID;
                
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
            arrayOfLatestInsertTimestamps[i] = item.LatestInsertTimestamp;
            if((item.CommunicationTargetName).includes("SURGERY:")){
                arrayOfCommunicationIDs[i] = item.SurgeryID;
                //Get the name of the room, don't even lookup unless it's a Surgery Conversation
                surgery.get(item.SurgeryID, 
                    function (data) { 
                        roomDescription = new Option(data.RoomDescription).innerHTML;
                        $('#listOfSurgeryConversations').append($('<div class="list-group-item" href="" style="background-color: #5ab39f; height: 40px"><span class="pull-right icon-arrow-right"></span><div><b><i>'+ item.CommunicationTargetName + ' - ' + roomDescription +'</i></b></div></div><div id="' + i + '" class="panelly" style="display: none;"></div>'));
                        communicator.findSurgeryMessages(item.SurgeryID,function(data){
                            $.each(data, function (j, item) {
                                $('#' + i).append($('<span class="fa-stack fa-1x"><i class="fa fa-comment-o fa-stack-2x"></i><span class="fa fa-stack-1x">' + item.UserName + '</span></span><span style="text-align:center">' + item.Message + '</span><br>'));
                            });
                            $('#' + i).append($('<div class="input-group"><input class="form-control" type="text" placeholder="Send Message..."><span class="input-group-btn"><button id="sendMessageButton" class="btn btn-default" type="button">SEND</button></span></div>'));
                        });
                });
                }
            else{
                arrayOfCommunicationIDs[i] = item.CommunicationUserID;
                $('#listOfPrivateConversations').append($('<div class="list-group-item" href="" style="background-color: #7fb4e1; height: 40px"><span class="pull-right icon-arrow-right"></span><div><b><i>'+ item.CommunicationTargetName +'</i></b></div></div><div id="' + i + '" class="panelly" style="display: none;"> </div>'));
                communicator.findPersonalMessages(currentUser, item.CommunicationUserID, function(data){
                    $.each(data, function (j, item) {
                        $('#' + i).append($('<span class="fa-stack fa-1x"><i class="fa fa-comment-o fa-stack-2x"></i><span class="fa fa-stack-1x">' + item.UserName + '</span></span><span style="text-align:center">' + item.Message + '</span><br>'));
                    });
                    $('#' + i).append($('<div class="input-group"><input class="form-control" type="text" placeholder="Send Message..."><span class="input-group-btn"><button id="sendMessageButton" class="btn btn-default" type="button">SEND</button></span></div>'));
                });
            }
        });
    }

    function appendSingleNewConversation(data){ //This will be hit if a new conversation comes across in the 20 second refresh
            if((data.CommunicationTargetName).includes("SURGERY:")){
                //Get the name of the room, don't even lookup unless it's a Surgery Conversation
                surgery.get(data.SurgeryID, 
                    function (data) { 
                        roomDescription = new Option(data.RoomDescription).innerHTML;
                        $('#listOfSurgeryConversations').append($('<div class="list-group-item" href="" style="background-color: #5ab39f; height: 40px"><span class="pull-right icon-arrow-right"></span><div><b><i>'+ data.CommunicationTargetName + ' - ' + roomDescription +'</i></b></div></div><div id="' + i + '" class="panelly" style="display: none;">  <span class="fa-stack fa-1x"><i class="fa fa-comment-o fa-stack-2x"></i><span  class="fa fa-stack-1x">DR</span></span><span style="text-align:center">Yes, its at the front desk</span><br><br><div class="input-group"><input class="form-control" type="text" placeholder="Send Message..."><span class="input-group-btn"><button id="sendMessageButton" class=" btn btn-default" type="button">SEND</button></span></div></div>'));
                });
                }
            else{
                $('#listOfPrivateConversations').append($('<div class="list-group-item" href="" style="background-color: #7fb4e1; height: 40px"><span class="pull-right icon-arrow-right"></span><div><b><i>'+ data.CommunicationTargetName +'</i></b></div></div><div id="' + i + '" class="panelly" style="display: none;">  <span class="fa-stack fa-1x"><i class="fa fa-comment-o fa-stack-2x"></i><span  class="fa fa-stack-1x">DR</span></span><span style="text-align:center">Yes, its at the front desk</span><br><br><div class="input-group"><input class="form-control" type="text" placeholder="Send Message..."><span class="input-group-btn"><button id="sendMessageButton" class="btn btn-default" type="button">SEND</button></span></div></div>'));
            }
    }

    function populatePrivateConversationsRefresh(data){ //This is only hit on the 20 second page refresh
        $.each(data, function (i, item) {

            if(item.LatestInsertTimestamp != arrayOfLatestInsertTimestamps[i]){ //Check to see if any of the messages have a new timestamp
                arrayOfLatestInsertTimestamps[i] = item.LatestInsertTimestamp;
                console.log("new message received in the conversation with local array of ID " + i);
                var quickStore = $('#' + i).find('div').find('input').val();
                if((item.CommunicationTargetName).includes("SURGERY:")){
                    $('#' + i).html('');
                    communicator.findSurgeryMessages(item.SurgeryID,function(data){
                        $.each(data, function (j, item) {
                            $('#' + i).append($('<span class="fa-stack fa-1x"><i class="fa fa-comment-o fa-stack-2x"></i><span class="fa fa-stack-1x">' + item.UserName + '</span></span><span style="text-align:center">' + item.Message + '</span><br>'));
                        });
                        $('#' + i).append($('<div class="input-group"><input class="form-control" type="text" placeholder="Send Message..."><span class="input-group-btn"><button id="sendMessageButton" class="btn btn-default" type="button">SEND</button></span></div>'));
                        $('#' + i).find('div').find('input').val(quickStore);
                    });
                    // alert(item.SurgeryID); This will only include list of surgeries on refresh
                }
                else{
                    $('#' + i).html('');
                    communicator.findPersonalMessages(currentUser, item.CommunicationUserID, function(data){
                        $.each(data, function (j, item) {
                            $('#' + i).append($('<span class="fa-stack fa-1x"><i class="fa fa-comment-o fa-stack-2x"></i><span class="fa fa-stack-1x">' + item.UserName + '</span></span><span style="text-align:center">' + item.Message + '</span><br>'));
                        });
                        $('#' + i).append($('<div class="input-group"><input class="form-control" type="text" placeholder="Send Message..."><span class="input-group-btn"><button id="sendMessageButton" class="btn btn-default" type="button">SEND</button></span></div>'));
                        $('#' + i).find('div').find('input').val(quickStore);
                    });
                    
                }
            }
        });
    }

    function populateListOfUsers(data) {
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
                roleName = "Vendor Rep";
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

    function appendNewConversation(name, communicationUserId){
        //numberOfConversations++;
        arrayOfCommunicationIDs.push(communicationUserId);
        arrayOfLatestInsertTimestamps.push("New conversation"); //push this so it will be able to grab new data
        // arrayOfCommunicationIDs
        // arrayOfLatestInsertTimestamps
        $('#listOfPrivateConversations').append($('<div class="list-group-item" href="" style="background-color: #7fb4e1; height: 40px"><span class="pull-right icon-arrow-right"></span><div><b><i>'+ name +'</i></b></div></div><div id="' + numberOfConversations + '" class="panelly" style="display: none;"> <div class="input-group"><input class="form-control" type="text" placeholder="Send Message..."><span class="input-group-btn"><button id="sendMessageButton" class="btn btn-default" type="button">SEND</button></span></div></div>'))
    }

    // Initialize the page.
    init();

    // Public API
    return {};

});