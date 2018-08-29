/**
 * /communicator.html page.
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

    var numberOfConversations; //Number of conversations, used to check if a new conversation came across on refresh
    var arrayOfLatestInsertTimestamps;
    var userList;

        /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        communicator.attachToSocket(remoteMessageCreated);
        
        var today = moment().format('MM/DD/YYYY');
        $('#communication-start-date').val(today);
        $('#communication-end-date').val(today);

        $(".datepicker").datetimepicker({
            format: 'MM/DD/YYYY'
        }).on('dp.change', function (ev) {
            getListOfConversations();
        });

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(appHeaderTemplate);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader);
        
        getListOfConversations();

        $("#createMessage").on('click', function(){
            $("#addNewConversation").modal();
            getListOfUsers();
        });

        $(document).on('click','.send-message-button',function() {
            sendMessage($(this));
        });

        $("#appendConversation").on('click', function() {
            var recipientId = $("#listOfAllUsers").val();
            var messageField = $("#newMessage").val();

            $('#newMessage').val('');

            communicator.sendPrivateMessage(recipientId, messageField,
                function () {       //Success callback
                    // No action needed currently - should be handled by Websocket
                    //refreshFlag = true;
                    //getListOfSurgeryConversations();
                });
        });

        $('.list-group').on('keypress', 'input[type="text"]', function(e) {
            if (e.which == 13) { // enter should submit text
                var sendButton = $(this).closest('.communication-send-panel').find('.send-message-button');
                sendMessage(sendButton);
                return false;
            }
        });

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

                        scrollBottomOfChat($(this));
                    }
                });
        });
    };

        var sendMessage = function (sendButton) {
            var messageElement = sendButton.closest('.communication-send-panel').find('input'); //get the message text
            var messageField = messageElement.val();
            messageElement.val(''); //clear out the message text

            var surgeryId = sendButton.data('surgery-id');
            var recipientId = sendButton.data('communication-user-id');

            if (typeof surgeryId !== typeof undefined && surgeryId != false) {

                communicator.sendSurgeryMessage(surgeryId, messageField,
                    function () {       //Success callback
                        // No action needed currently - should be handled by Websocket
                        //refreshFlag = true;
                        //getListOfSurgeryConversations();
                    });
            }
            else {
                communicator.sendPrivateMessage(recipientId, messageField,
                    function () {       //Success callback
                        // No action needed currently - should be handled by Websocket
                        //refreshFlag = true;
                        //getListOfSurgeryConversations();
                    });
            }
        };

        /*
         * When messages generated by users, this method will trigger to allow screen to refresh
         * */
        var remoteMessageCreated =
            function(message, senderRoleId, senderUserName, insertTimestamp, surgeryId, communicationUserId) {
                var messageObject = {
                    SenderRoleID: senderRoleId,
                    UserName: senderUserName,
                    InsertTimestamp: insertTimestamp,
                    Message: message
                };

                var chatPanel = null;
                if (surgeryId != null) {
                    chatPanel = $('.panelly[data-surgery-id="' + surgeryId + '"] .chat-scroller');
                } else if (communicationUserId != null) {
                    chatPanel = $('.panelly[data-communication-user-id="' + communicationUserId + '"] .chat-scroller');
                } else {
                    // error condition
                    return;
                }
                if (chatPanel.length == 0) {
                    // we have a new conversation - create new group for this
                    var group = {
                        SurgeryID: surgeryId,
                        CommunicationUserID: communicationUserId,
                        BackgroundColor: surgeryId == null ? '#5ab39f' : '#7fb4e1',
                        CommunicationTargetName: surgeryId == null ? findUser(communicationUserId) : senderUserName
                    };

                    var groupTemplate = hbr.compile(communicationGroupTemplate);

                    var groupChat = groupTemplate({
                        Deletable: surgeryId == null ? 1 : 0,
                        Groups: [group]
                    });
                    if (surgeryId != null)
                        $('#listOfSurgeryConversations').append(groupChat);
                    else {
                        $('#listOfPrivateConversations').append(groupChat);
                    }

                    populateGroupChatMessage(group);
                    return;
                }

                var surgeryChatTemplate = hbr.compile(communicationChatTemplate);
                chatPanel.append(surgeryChatTemplate({ Messages: [messageObject] }));

                // scroll new message into view
                chatPanel.animate({
                        scrollTop: chatPanel[0].scrollHeight
                    },
                    300);

                chatPanel.find('div').last().fadeTo(100, 0.3, function() { $(this).fadeTo(500, 1.0); });
            };

        var findUser = function (userId) {
            var user = _.find(userList, { UserID: userId });

            if (user == null)
                return 'UNKNOWN';

            return user.RoleName + ': ' + user.LastName;
        };

        var deleteConversation = function(deleteButton) {
            var confirmDelete = confirm('Delete this conversation?');

            if (!confirmDelete)
                return;

            var deleteGroup = deleteButton.closest('div.list-group-item');
            var communicationUserId = deleteGroup.data('communication-user-id');

            communicator.deletePrivateConversation(communicationUserId,
                function() {
                    window.location.reload();
                });
        };

        var getListOfConversations = function() {
            communicator.findMessageGroups(
                $('#communication-start-date').val(),
                $('#communication-end-date').val(),
                function(data) {
                    numberOfConversations = data.length;
                    arrayOfLatestInsertTimestamps = new Array(data.length); //create the array to store timestamps
                    populateConversations(data);
                }
            );
        };

        var getListOfUsers = function() {
            users.searchUsers(
                null,
                null,
                function(data) {
                    userList = data;

                    $('#listOfAllUsers').empty();
                    $.each(userList, function (i, user) {
                        $('#listOfAllUsers').append($('<option>', {
                            value: user.UserID,
                            text: window.getStaffRoleNameByStaffRoleId(user.RoleID) + ': ' + user.LastName + ', ' + user.FirstName
                        }));
                    });
                }
            );
        };

        var populateConversations = function(data) {
            var groupTemplate = hbr.compile(communicationGroupTemplate);
            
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

            $.each(data, function (i, communicationGroup) {
                populateGroupChatMessage(communicationGroup);
            });
        };

        var populateGroupChatMessage = function (communicationGroup) {
            var chatTemplate = hbr.compile(communicationChatTemplate);

            if (communicationGroup.SurgeryID != null) {
                //Get the name of the room, don't even lookup unless it's a Surgery Conversation
                communicator.findSurgeryMessages(communicationGroup.SurgeryID,
                    function (messages) {
                        var chatPanel = $('.panelly[data-surgery-id="' + communicationGroup.SurgeryID + '"]');
                        var chatScroller = chatPanel.find('.chat-scroller');

                        chatScroller.html(chatTemplate({ Messages: messages }));

                        scrollBottomOfChat(chatPanel);
                    });
            } else {
                communicator.findPersonalMessages(OpFlow.AuthorizedUser.UserID,
                    communicationGroup.CommunicationUserID,
                    function (messages) {
                        var chatPanel = $('.panelly[data-communication-user-id="' + communicationGroup.CommunicationUserID + '"]');
                        var chatScroller = chatPanel.find('.chat-scroller');


                                chatScroller.html(chatTemplate({ Messages: messages }));

                                scrollBottomOfChat(chatPanel);
                            });
                    }
        };

        var scrollBottomOfChat = function(chatPanel) {
            var scroller = chatPanel.find('.chat-scroller');
            scroller.scrollTop(scroller[0].scrollHeight);
        };

    // Initialize the page.
    init();

    // Public API
    return {};

});