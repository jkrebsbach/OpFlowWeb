/**
 * / Common logic for communication panels
 */
define([
    'jquery',
    'handlebars',
    'moment',
    'opflow/model/communicator',
    'opflow/controller/communicator-common',
    'text!opflow/view/partials/communication-chat-template.html'
],
    function ($, hbr, moment, communicator, communicatorCommon, communicationChatTemplate) {

        var _trayProposalId = null;
        var surgeryChatTemplate = hbr.compile(communicationChatTemplate);
        
        var init = function (trayProposalId, successCallback) {

            _trayProposalId = trayProposalId;
            
            loadChatPanels();

            communicatorCommon.loadChatPanels = loadChatPanels;
        };

        var hideUnreadMessages = function () {
            var $chatButton = $('.schedule-msg-btn[data-tray-id=' + _trayProposalId + ']');
            $chatButton.removeClass('unread-messages');
            $chatButton.find('.last-message').empty('');
        };

        var loadChatPanels = function () {
            hideUnreadMessages();

            communicator.findTrayProposalMessages(_trayProposalId,
                function (data) {
                    var $chatPanel = $('#tray-rationalization-communication-pnl');
                    $chatPanel.attr('data-tray-id', _trayProposalId);
                    $chatPanel.find('.chat-panel-send').attr('data-tray-id', _trayProposalId);

                    var $chatScroller = $chatPanel.find('.chat-scroller');
                    $chatScroller.html(surgeryChatTemplate(data));
                    partialScrollBottomOfChat($chatScroller);
                });
        };

        function partialScrollBottomOfChat($chatPanel) {
            if ($chatPanel.length > 0)
                $chatPanel.scrollTop($chatPanel[0].scrollHeight);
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