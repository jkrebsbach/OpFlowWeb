/**
 * / Common logic for communication panels
 */
define([
        'jquery',
        'opflow/model/communicator',
        'handlebars',
        'text!opflow/view/partials/communication-group-template.html',
        'text!opflow/view/partials/communication-chat-template.html'
    ],
    function ($, communicator, hbr, communicationGroupTemplate, communicationChatTemplate) {

        var _surgery = null;
        var _primarySurgeon = null;

        /**
         * Initialize the page.
         * @return void
         */
        var init = function(surgery, primarySurgeon, successCallback) {
            _surgery = surgery;
            _primarySurgeon = primarySurgeon;

            $('#communication-group-panel').on('click', '.list-group-item', function (e) {
                toggleSurgeonCommunicationPanel($(this));
            });

            // Event handler for Next Step button
            $('.chat-panel').on('click', '.dashboard-chat-panel-send', function (e) {
                sendCommunication($(this).data('chat-section'));
            });

            // Refresh chat dialog every 20 seconds
            setInterval(loadChatPanels, 20 * 1000);

            loadChatPanels();
        }

        /*
         * Expand and collapse communication group
         * */
        var toggleSurgeonCommunicationPanel = function (sectionHeader) {
            if (sectionHeader.children("span").hasClass("pull-right icon-arrow-right")) {
                sectionHeader.children("span").removeClass("pull-right icon-arrow-right").addClass("pull-right icon-arrow-down");
            }
            else {
                sectionHeader.children("span").removeClass("pull-right icon-arrow-down").addClass("pull-right icon-arrow-right");
            }
            sectionHeader.next(".panelly").slideToggle(function () {
                var check = $(this).is(':hidden');
                if (check) {
                    console.log('up');
                } else {
                    console.log('down');
                }
            });
        }

        var sendCommunication = function (chatSection) {
            var chatMessage = $('#' + chatSection + '-chat-text');

            var message = chatMessage.val();
            if (message == '')
                return;

            chatMessage.val('');
            communicator.sendSurgeryMessage(_surgery.SurgeryID, message, function (data) {
                loadChatPanels();
            });
        };

        var loadChatPanels = function () {
            communicator.findSurgeryMessages(_surgery.SurgeryID,
                function (data) {
                    // TODO:  Move this into Debrief partial
                    //debriefController.loadDebriefCommunication(data);

                    var surgeryChatTemplate = hbr.compile(communicationChatTemplate);
                    var chatPanel = $('#surgery-chat-panel');
                    chatPanel.html(surgeryChatTemplate(data))
                        .scrollTop(chatPanel[0].scrollHeight);
                });

            if (_primarySurgeon != null) {
            
                // filter messages to day of surgery
                var surgeryDate = _surgery.ActualStartDateTime;
                if (surgeryDate == null) // if surgery hasn't started, use scheduled date to start
                    surgeryDate = _surgery.ScheduleDateTime;

                communicator.findDailyMessageGroups(_primarySurgeon.UserID, surgeryDate,
                    function (data) {
                        // exclude current surgery from the list, filter to only surgery communications
                        var groups = _.filter(data,
                            function (group) {
                                return group.SurgeryID != null && group.SurgeryID !== _surgery.SurgeryID;
                            });

                        $.each(data, function (i, item) {
                            item.BackgroundColor = (item.SurgeryID == null ? '#5ab39f' : '#7fb4e1');
                        });

                        var surgeryChatTemplate = hbr.compile(communicationGroupTemplate);
                        var communicationGroupPanel = $('#communication-group-panel');

                        if (groups.length === 0) {
                            communicationGroupPanel.html('No other daily surgeon communication found');
                            return;
                        }
                        communicationGroupPanel.html(surgeryChatTemplate(groups));

                        $.each(groups,
                            function (index, group) {
                                communicator.findSurgeryMessages(group.SurgeryID,
                                    function (chatData) {
                                        if (chatData.length > 0) {
                                            var surgeryChatTemplate = hbr.compile(communicationChatTemplate);
                                            var surgeryChatPanel = $('#communication-group-panel .panelly[data-surgery-id="' + chatData[0].SurgeryID + '"]');
                                            surgeryChatPanel.html(surgeryChatTemplate(chatData));
                                        }
                                    });
                            });
                    });
            }
        };

        return {
            init: init
        };
    });