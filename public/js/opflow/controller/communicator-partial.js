/**
 * / Common logic for communication panels
 */
define([
        'jquery',
        'handlebars',
        'moment',
        'opflow/model/communicator',
        'opflow/controller/communicator-common',
        'text!opflow/view/partials/communication-group-template.html',
        'text!opflow/view/partials/communication-chat-template.html'
    ],
    function ($, hbr, moment, communicator, communicatorCommon, communicationGroupTemplate, communicationChatTemplate) {

        var _surgeryId = null;
        var _primarySurgeon = null;
        var _surgeryChangedMethod = null;

        /**
         * Initialize the page.
         * @return void
         */
        var init = function(surgeryId, primarySurgeon, successCallback) {

            _surgeryId = surgeryId;
            _primarySurgeon = primarySurgeon;
            
            // Refresh chat dialog every 20 seconds
            //setInterval(loadChatPanels, 20 * 1000);

            loadChatPanels();

            communicatorCommon.loadChatPanels = loadChatPanels;
            communicatorCommon.setupSurgeryChangedMethod(surgeryChanged);
        };

        var surgeryChanged = function(propertyName, surgeryId) {
            if (surgeryId != _surgeryId || _surgeryChangedMethod == null)
                return;

            _surgeryChangedMethod(propertyName, surgeryId);
        };

        var loadChatPanels = function () {
            var surgeryChatTemplate = hbr.compile(communicationChatTemplate);
            var surgeryGroupTemplate = hbr.compile(communicationGroupTemplate);
            communicator.findSurgeryMessages(_surgeryId,
                function (data) {
                    var surgeryGroup = { SurgeryID: _surgeryId };

                    var groupPanel = $('#surgery-chat-panel');
                    groupPanel.attr('data-surgery-id', _surgeryId);
                    groupPanel.html(surgeryGroupTemplate({ Groups: [surgeryGroup], HideToggle:'Y' }));

                    var chatPanel = groupPanel.find('.chat-scroller');
                    chatPanel.html(surgeryChatTemplate({ Messages: data }));

                    partialScrollBottomOfChat(chatPanel);
                });

            if (_primarySurgeon != null) {

                $('.surgeon-communication-label').html('Today\'s cases: Dr. ' + _primarySurgeon.LastName);
                var today = moment().format('MM-DD-YYYY');

                communicator.findUserMessageGroups(_primarySurgeon.UserID, today, today,
                    function (data) {
                        // exclude current surgery from the list, filter to only surgery communications
                        var groups = _.filter(data,
                            function (group) {
                                return group.SurgeryID != null && group.SurgeryID !== _surgeryId;
                            });

                        $.each(data, function (i, item) {
                            item.BackgroundColor = (item.SurgeryID == null ? '#5ab39f' : '#7fb4e1');
                        });

                        var communicationGroupPanel = $('#communication-group-panel');

                        if (groups.length === 0) {
                            communicationGroupPanel.html('<div class="chat-scroller">No other daily surgeon communication found</div>');
                            return;
                        }
                        communicationGroupPanel.html(surgeryGroupTemplate(
                            {
                                Groups: groups,
                                Deletable: 0
                            }));

                        $.each(groups, function (index, group) {
                            communicatorCommon.populateGroupChatMessage(group);
                        });

                    });
            }
        };

        function partialScrollBottomOfChat(chatPanel) {
            if (chatPanel.length > 0)
                chatPanel.scrollTop(chatPanel[0].scrollHeight);
        };

        // Public API
        return {
            init: init,

            advanceSurgery: function (surgeryId, stepTime, startSurgery, successCallback) {
                communicatorCommon.advanceSurgery(surgeryId, stepTime, startSurgery, successCallback);
            },

            toggleDelay: function (surgeryId, startTime, endTime, delayReasonId, customReason, successCallback) {
                communicatorCommon.toggleDelay(surgeryId, startTime, endTime, delayReasonId, customReason, successCallback);
            },

            setupSurgeryChangedMethod: function (eventHandler) {
                _surgeryChangedMethod = eventHandler;
            }
        };
    });