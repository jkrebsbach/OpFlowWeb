/**
* / Common logic for communication panels
*/
    define([
            'jquery',
            'handlebars',
            'moment',
            'opflow/model/communicator',
            'text!opflow/view/partials/communication-group-template.html',
            'text!opflow/view/partials/communication-chat-template.html'
        ],
        function ($, hbr, moment, communicator, communicationGroupTemplate, communicationChatTemplate) {

            var loadChatPanels;
            var surgeryChangedMethod = null;
            var activePage = true;

            var compiledGroupTemplate = hbr.compile(communicationGroupTemplate);
            var surgeryChatTemplate = hbr.compile(communicationChatTemplate);

        var init = function () {

            communicator.attachToSocket(remoteMessageCreated, surgeryChanged);

            if ("Notification" in window) {
                Notification.requestPermission();
            }
            
            // Event handler for Send communication button
            $(document).on('click', '.chat-panel-send',
                function (e) {
                    sendCommunication($(this));
                });



            $(window).focus(function () {
                activePage = true;
            });

            $(window).blur(function () {
                activePage = false;
            });

            $('.chat-panel').on('click', function (e) {
                // clear custom highlighting
                $(this).find('.chat-scroller').css('background-color', '#FFF');
            });

            $('.chat-panel').on('focus', 'input[type="text"]', function (e) {
                // clear custom highlighting
                $(this).closest('.panelly').find('.chat-scroller').css('background-color', '#FFF');
            });

            $('.chat-panel').on('keypress', 'input[type="text"]', function (e) {
                if (e.which == 13) { // enter should submit text
                    var $sendButton = $(this).closest('.communication-send-panel').find('.send-message-button');
                    sendCommunication($sendButton);
                    return false;
                }
            });

            $('#communication-group-panel').on('click', '.delete-conversation', function (e) {
                e.stopPropagation();
                deleteConversation($(this));
            });

            $("#appendConversation").on('click', function () {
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

            //This click event is created to make all list items "dropdownable"
            $("#communication-group-panel").on('click', '.list-group-item', function () {
                if ($(this).children("span").hasClass("pull-right icon-arrow-right")) {
                    $(this).children("span").removeClass("pull-right icon-arrow-right").addClass("pull-right icon-arrow-down");
                }
                else {
                    $(this).children("span").removeClass("pull-right icon-arrow-down").addClass("pull-right icon-arrow-right");
                }
                $(this).next(".panelly").slideToggle(function () {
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

        var deleteConversation = function (deleteButton) {
            var confirmDelete = confirm('Delete this conversation?');

            if (!confirmDelete)
                return;

            var deleteGroup = deleteButton.closest('div.list-group-item');
            var communicationUserId = deleteGroup.data('communication-user-id');

            communicator.deletePrivateConversation(communicationUserId,
                function () {
                    window.location.reload();
                });
        };

        var sendCommunication = function ($chatButton) {
            var $inputGroup = $chatButton.closest('div.input-group');
            var $chatMessage = $inputGroup.find('input');

            var message = $chatMessage.val();
            if (message == '')
                return;

            var trayId = $chatButton.data('tray-id');
            var surgeryId = $chatButton.data('surgery-id');
            var communicationUserId = $chatButton.data('communication-user-id');

            $chatMessage.val('');
            if (trayId != null) {
                communicator.sendTrayRationalizationMessage(trayId, message, loadChatPanels);
            } else if (surgeryId != '') {
                communicator.sendSurgeryMessage(surgeryId, message, loadChatPanels);
            } else {
                communicator.sendPrivateMessage(communicationUserId, message, loadChatPanels);
            }
        };

        var showNotification = function(notificationMessage) {
            if (!("Notification" in window)) {
                if (!activePage) {
                    window.open('MessageReceived.html', '', 'width=200, height=100');
                }
                return; // This browser does not support system notifications
            }
            // check whether notification permissions have already been granted
            else if (Notification.permission === "granted") {
                // If it's okay let's create a notification
                var notification = new Notification(notificationMessage);
            }
            // need to ask the user for permission
            else if (Notification.permission !== 'denied') {
                Notification.requestPermission(function(permission) {
                    // If the user accepts, let's create a notification
                    if (permission === "granted") {
                        var notification = new Notification(notificationMessage);
                    }
                });
            }

            // Finally, if the user has denied notifications and you 
            // want to be respectful there is no need to bother them any more.
        };

        /*
         * When messages generated by users, this method will trigger to allow screen to refresh
         * */
        var remoteMessageCreated =
            function (message, senderRoleId, senderUserId, senderUserName, insertTimestamp, surgeryId, communicationUserId, trayProposalId) {
                var messageObject = {
                    SenderRoleID: senderRoleId,
                    UserName: senderUserName,
                    InsertTimestamp: insertTimestamp,
                    Message: message
                };

                var $chatPanel = null;
                if (surgeryId != null) {
                    $chatPanel = $('.panelly[data-surgery-id="' + surgeryId + '"] .chat-scroller');
                } else if (communicationUserId != null) {
                    $chatPanel = $('.panelly[data-communication-user-id="' + communicationUserId + '"] .chat-scroller');
                } else if (trayProposalId != null) {
                    $chatPanel = $('.panelly[data-tray-id="' + trayProposalId + '"] .chat-scroller');
                } else {
                    // error condition
                    return;
                }
                if ($chatPanel.length == 0) {
                    // we have a new conversation - create new group for this
                    var group = {
                        SurgeryID: surgeryId,
                        CommunicationUserID: communicationUserId,
                        BackgroundColor: surgeryId == null ? '#5ab39f' : '#7fb4e1',
                        CommunicationTargetName: senderUserName
                    };

                    var groupChat = compiledGroupTemplate({
                        Deletable: surgeryId == null ? 1 : 0,
                        Groups: [group]
                    });
                    if (surgeryId != null)
                        $('#listOfSurgeryConversations').append(groupChat);
                    else {
                        $('#listOfPrivateConversations').append(groupChat);
                    }

                    _populateGroupChatMessage(group);
                    return;
                } else {
                    showUnreadMessages(surgeryId, communicationUserId, trayProposalId);
                }

                $chatPanel.find('div').last().fadeTo(100, 0.3, function () { $(this).fadeTo(500, 1.0); });
                $chatPanel.append(surgeryChatTemplate({ Messages: [messageObject] }))
                    .animate({ scrollTop: $chatPanel[0].scrollHeight }, 300);

                if (senderUserId != OpFlow.AuthorizedUser.UserID)
                {
                    showNotification(message);
                    $chatPanel.css('background-color', 'red');
                }
            };

            var surgeryChanged = function (propertyName, surgeryId) {
                if (surgeryChangedMethod != null) {
                    surgeryChangedMethod(propertyName, surgeryId);
                }
            };

        var _populateGroupChatMessage = function (communicationGroup) {
            var chatTemplate = hbr.compile(communicationChatTemplate);

            if (communicationGroup.SurgeryID != null) {
                //Get the name of the room, don't even lookup unless it's a Surgery Conversation
                communicator.findSurgeryMessages(communicationGroup.SurgeryID,
                    function (messages) {
                        var $chatPanel = $('.panelly[data-surgery-id="' + communicationGroup.SurgeryID + '"]');
                        var chatScroller = $chatPanel.find('.chat-scroller');

                        chatScroller.html(chatTemplate({ Messages: messages }));

                        scrollBottomOfChat($chatPanel);
                    });
            } else {
                communicator.findPersonalMessages(OpFlow.AuthorizedUser.UserID,
                    communicationGroup.CommunicationUserID,
                    function (messages) {
                        var $chatPanel = $('.panelly[data-communication-user-id="' + communicationGroup.CommunicationUserID + '"]');
                        var $chatScroller = $chatPanel.find('.chat-scroller');


                        $chatScroller.html(chatTemplate({ Messages: messages }));

                        scrollBottomOfChat($chatPanel);
                    });
            }
        };

        var showUnreadMessages = function (surgeryId, communicationUserId, trayProposalId) {
            var newMessage = moment();

            if (trayProposalId != null) {
                var $chatButton = $('.schedule-msg-btn[data-tray-id=' + trayProposalId + ']');
                $chatButton.addClass('unread-messages');
                $chatButton.find('.last-message').text('Last Message ' + newMessage.format('M/D h:mm'));
            }
        };

        var scrollBottomOfChat = function ($chatPanel) {
            var $scroller = $chatPanel.find('.chat-scroller');
            if ($scroller.length > 0) {
                $scroller.scrollTop($scroller[0].scrollHeight);
            }
        };

        init();

        return {
            init: init,

            advanceSurgery: function(surgeryId, stepTime, startSurgery, successCallback) {
                communicator.advanceSurgery(surgeryId, stepTime, startSurgery, successCallback);
            },

            toggleDelay: function (surgeryId, startTime, endTime, delayReasonId, customReason, successCallback) {
                communicator.toggleDelay(surgeryId, startTime, endTime, delayReasonId, customReason, successCallback);
            },

            populateGroupChatMessage: function(communicationGroup) {
                _populateGroupChatMessage(communicationGroup);
            },

            setupSurgeryChangedMethod: function (eventHandler) {
                surgeryChangedMethod = eventHandler;
            }
        };
    });