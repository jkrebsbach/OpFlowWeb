/**
 * /cards.html page.
 */
define(['jquery', 
        'handlebars',
        'lodash',
        'moment',
        'datepicker',
        'opflow/model/surgery',
        'opflow/model/users',
        'opflow/model/communicator',
        'text!opflow/view/partials/communication-group-template.html',
        'text!opflow/view/partials/communication-chat-template.html', 
        'text!opflow/view/communicator/app-content-header.html'], 
    function ($,
        hbr,
        lodash,
        moment,
        datepicker,
        surgery,
        users,
        communicator,
        communicationGroupTemplate,
        communicationChatTemplate,
        appHeaderTemplate) {

    var refreshFlag = false; //Set refresh to differentiate first call vs 20 second refreshes
    var numberOfConversations; //Number of conversations, used to check if a new conversation came across on refresh
    var arrayOfLatestInsertTimestamps;
    var arrayOfCommunicationIDs = new Array();
    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        $('#test-signalr').click(function () {
            communicator.sendCommunication('MMM', 'NNN');
        });

        communicator.attachToSocket(function(name, message) {
            alert(name + ' - ' + message);
        });
        
        var today = moment().format('MM/DD/YYYY');
        $('#communication-start-date').val(today);
        $('#communication-end-date').val(today);

        $(".datepicker").datetimepicker({
            format: 'MM/DD/YYYY'
        }).on('dp.change', function (ev) {
            getListOfSurgeryConversations();
        });

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(appHeaderTemplate);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader);
        
        getListOfSurgeryConversations();

        $("#createMessage").on('click', function(){
            $("#addNewConversation").modal();
            getListOfUsers();
        });

        $(document).on('click','.input-group-btn',function(){
            var conversationId = $(this).parent().parent().attr('id');
            //console.log(conversationId);
            console.log("Conversation being sent to ID: " + arrayOfCommunicationIDs[conversationId]); //This will output either SurgeryID or CommunicationUserID
            var messageField = $(this).siblings('input').val(); //get the message text
            $(this).siblings('input').val(''); //clear out the message text
            var titleOfGroup = $(this).parent().parent().prev().text();
            var attr = $(this).parent().parent().prev().attr('data-surgery-id'); //grabs attribute of expanded DOM element
            if (typeof attr !== typeof undefined && attr !== false) { //checks if this group contains the attr above (this only exists for Surgery Conversations)
                communicator.sendSurgeryMessage(arrayOfCommunicationIDs[conversationId], messageField,
                    function () {       //Success callback
                        alert("Surgery Group Message Sent to " + titleOfGroup);
                        refreshFlag = true;
                        getListOfSurgeryConversations();
                    });
            }
            else{
                communicator.sendPrivateMessage(arrayOfCommunicationIDs[conversationId], messageField,
                    function () {       //Success callback
                        alert("Private Message Sent to " + titleOfGroup);
                        refreshFlag = true;
                        getListOfSurgeryConversations();
                    });
            }

        });

        $("#appendConversation").on('click', function() {
            var conversationPartnerNameFullName = $("#listOfAllUsers").children("option").filter(":selected").text();
            var conversationPartnerName = conversationPartnerNameFullName.split(',');
            var communicationUserId = $("#listOfAllUsers").children("option").filter(":selected").val();
            appendNewConversation(conversationPartnerName[0], communicationUserId);
        });

        window.setInterval(function(){
            refreshFlag = true;
            getListOfSurgeryConversations();
          }, 20000);


        $('.list-group').on('click', '.delete-conversation', function (e) {
            e.stopPropagation();
            deleteConversation($(this));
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
                        //console.log('up');
                    } else {
                        //console.log('down')
                        $(this).scrollTop($(this)[0].scrollHeight); //When a group is open, scroll to bottom of conversation
                    }
                });
        });
    };

        var deleteConversation = function (deleteButton) {
            var confirmDelete = confirm('Delete this conversation?');

            if (!confirmDelete)
                return;

            var deleteGroup = deleteButton.closest('div.list-group-item');
            var communicationUserId = deleteGroup.data('communication-user-id');

            communicator.deletePrivateConversation(communicationUserId, function() {
                window.location.reload();
            });
        }

        var getListOfSurgeryConversations = function() {
            communicator.findMessageGroups(
                $('#communication-start-date').val(),
                $('#communication-end-date').val(),
                function(data) {
                    if (refreshFlag == true) { //This only happens on refreshes
                        console.log("refreshed");
                        if (numberOfConversations != data.length) {
                            numberOfConversations = data.length;
                            //console.log(data[data.length-1]);
                            $('#listOfPrivateConversations').html($(''));
                            $('#listOfSurgeryConversations').html($(''));
                            populatePrivateConversations(data);
                            //appendSingleNewConversation(data); //This will append the last conversation added to the array
                        } else {
                            populatePrivateConversationsRefresh(data);
                        }
                    } else { //happens once, on page load
                        numberOfConversations = data.length;
                        arrayOfLatestInsertTimestamps = new Array(data.length); //create the array to store timestamps
                        populatePrivateConversations(data);
                    }
                }
            );
        };

        var getListOfUsers = function() {
            users.searchUsers(
                null,
                null,
                function(data) {
                    populateListOfUsers(data);
                }
            );
        };

        var populatePrivateConversations = function(data) {
            var groupTemplate = hbr.compile(communicationGroupTemplate);
            var chatTemplate = hbr.compile(communicationChatTemplate);

            $.each(data,
                function(i, item) {
                    item.BackgroundColor = (item.SurgeryID == null ? '#5ab39f' : '#7fb4e1');
                });

            var surgeryChats = _.filter(data,
                function(group) {
                    return group.SurgeryID != null;
                });

            var privateChats = _.filter(data,
                function(group) {
                    return group.SurgeryID == null;
                });

            $('#listOfSurgeryConversations').html(groupTemplate({
                Groups: surgeryChats,
                Deletable: 0
            }));
            $('#listOfPrivateConversations').html(groupTemplate({
                Groups: privateChats,
                Deletable: 1
            }));

            $.each(data,
                function(i, communicationGroup) {
                    arrayOfLatestInsertTimestamps[i] = communicationGroup.LatestInsertTimestamp;
                    if (communicationGroup.SurgeryID != null) {
                        arrayOfCommunicationIDs[i] = communicationGroup.SurgeryID;
                        //Get the name of the room, don't even lookup unless it's a Surgery Conversation
                        communicator.findSurgeryMessages(communicationGroup.SurgeryID,
                            function(messages) {
                                var chatPanel = $('.panelly[data-surgery-id="' + communicationGroup.SurgeryID + '"]');

                                chatPanel.html(chatTemplate({ Group: communicationGroup, Messages: messages }));
                            });
                    } else {
                        arrayOfCommunicationIDs[i] = communicationGroup.CommunicationUserID;
                        communicator.findPersonalMessages(OpFlow.AuthorizedUser,
                            communicationGroup.CommunicationUserID,
                            function(messages) {
                                var chatPanel = $('.panelly[data-communication-user-id="' +
                                    communicationGroup.CommunicationUserID +
                                    '"]');

                                chatPanel.html(chatTemplate({ Group: communicationGroup, Messages: messages }));
                            });
                    }
                });
        };

        var appendSingleNewConversation =
            function(data) { //This will be hit if a new conversation comes across in the 20 second refresh
                if (data.SurgeryID != null) {
                    //Get the name of the room, don't even lookup unless it's a Surgery Conversation
                    surgery.get(data.SurgeryID,
                        function(data) {
                            $('#listOfSurgeryConversations').append($('<div class="list-group-item" data-surgery-id="' +
                                item.SurgeryID +
                                '" href="" style="background-color: #7fb4e1; height: 40px"><span class="pull-right icon-arrow-right"></span><div><b><i>' +
                                data.CommunicationTargetName +
                                '</i></b></div></div><div id="' +
                                i +
                                '" class="panelly" style="display: none; max-height: 150px; overflow: auto">  <span class="fa-stack fa-1x"><i class="fa fa-comment-o fa-stack-2x"></i><span  class="fa fa-stack-1x">DR</span></span><span style="text-align:center">Yes, its at the front desk</span><br><br><div class="input-group"><input class="form-control" type="text" placeholder="Send Message..."><span class="input-group-btn"><button id="sendMessageButton" class=" btn btn-default" type="button">SEND</button></span></div></div>'));

                        });
                } else {
                    $('#listOfPrivateConversations').append($('<div class="list-group-item" data-surgery-id="' +
                        item.SurgeryID +
                        '" href="" style="background-color: #5ab39f; height: 40px"><span class="pull-right icon-arrow-right"></span><div><b><i>' +
                        data.CommunicationTargetName +
                        '</i></b></div></div><div id="' +
                        i +
                        '" class="panelly" style="display: none; max-height: 150px; overflow: auto">  <span class="fa-stack fa-1x"><i class="fa fa-comment-o fa-stack-2x"></i><span  class="fa fa-stack-1x">DR</span></span><span style="text-align:center">Yes, its at the front desk</span><br><br><div class="input-group"><input class="form-control" type="text" placeholder="Send Message..."><span class="input-group-btn"><button id="sendMessageButton" class="btn btn-default" type="button">SEND</button></span></div></div>'));
                }
            };

    function populatePrivateConversationsRefresh(data){ //This is only hit on the 20 second page refresh
        $.each(data, function (i, item) {

            if(item.LatestInsertTimestamp != arrayOfLatestInsertTimestamps[i]){ //Check to see if any of the messages have a new timestamp
                arrayOfLatestInsertTimestamps[i] = item.LatestInsertTimestamp;
                console.log("new message received in the conversation with local array of ID " + i);
                var quickStore = $('#' + i).find('div').find('input').val();
                if(item.SurgeryID != null){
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
                    communicator.findPersonalMessages(OpFlow.AuthorizedUser, item.CommunicationUserID, function(data){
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
        var allActivePrivateConversations = $("#listOfPrivateConversations").children().children().children().text(); //This will return text that exists in the titles of the private conversations
        if(!allActivePrivateConversations.includes(name)){
            arrayOfCommunicationIDs.push(communicationUserId);
            arrayOfLatestInsertTimestamps.push("New conversation"); //push this so it will be able to grab new data
            $('#listOfPrivateConversations').append($('<div class="list-group-item" href="" style="background-color: #5ab39f; height: 40px"><span class="pull-right icon-arrow-right"></span><div><b><i>'+ name +'</i></b></div></div><div id="' + numberOfConversations + '" class="panelly" style="display: none; max-height: 150px; overflow: auto"> <div class="input-group"><input class="form-control" type="text" placeholder="Send Message..."><span class="input-group-btn"><button id="sendMessageButton" class="btn btn-default" type="button">SEND</button></span></div></div>'))
        }
        else{
            alert("Conversation has already been started with " + name);
        }
    }

    // Initialize the page.
    init();

    // Public API
    return {};

});