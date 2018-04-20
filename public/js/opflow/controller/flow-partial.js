/**
 * /flow.html page.
 */
define([
    'jquery',
    'opflow/model/flows',
    'opflow/model/bundles',
    'opflow/model/procedures',
    'handlebars',
    'text!opflow/view/flow/app-content-header.html',
    'text!opflow/view/flow/tabs.html',
    'text!opflow/view/flow/flow-notification-template.html'
], function($, flows, bundles, procedures, hbr, headerTemplate, tabsTemplate, flowNotificationTemplate) {

    var flowId = null;
    var users = null;

    var Flow = null;
    var Steps = null;
    var Contents = null;
    var Notifications = null;
    var Feedback = null;


    /**
     * Initialize the page.
     * @return void
     */
    var init = function(successCallback) {

        // Event handler for add notification to flow step modal dialog button
        $('#flow-target').on('click', '.add-message-button', function (e) {
            showCreateNotificationModal($(this));
        });

        // Event handler for add notification to flow step modal dialog button
        $('#edit-notification-modal').on('click', '#delete-notification-button', function (e) {
            showDeleteNotificationModal($(this));
        });

        // Event handler for add notification to flow step modal dialog button
        $('#edit-notification-modal').on('click', '#save-notification-button', function (e) {
            saveNotification($(this));
        });

        if (flowId == null) {
            successCallback();
        } else {
            flows.getDetails(flowId, function(data) {
                var flowTemplate = hbr.compile(tabsTemplate);

                var context = {
                    flow: data.Flow,
                    steps: data.Steps,
                    contents: data.Contents,
                    notifications: data.Notifications,
                    feedbacks: data.Feedback
                };

                $.each(data.Steps, function(index, step) {
                    $.each(step.FlowImages, function (index, flowImage) {
                        flowImage.FlowImagePath = OpFlow.ApiBaseUrl + '/api/image/flowImage?flowId=' +
                            flowId + '&flowImageId=' + flowImage.FlowImageID;
                    });
                });

                Flow = data.Flow;
                Steps = data.Steps;
                Contents = data.Contents;
                Notifications = data.Notifications;
                Feedback = data.Feedback;

                var tabContent = flowTemplate(context);
                $('#flow-target').html(tabContent);

                // activate first tab
                $('#flow-target ul.nav-tabs li:first').addClass('active');
                $('#flow-target div.tab-content div.tab-pane:first').addClass('active');

                $('#flow-description').html(data.Flow.FlowDescription);

                if (successCallback != null) {
                    successCallback();
                }
            });
        }
    };

    var renderEditFlowNotificationModal = function (flowNotification) {
        var editTemplate = hbr.compile(flowNotificationTemplate);

            $('#edit-flow-message-target').html(editTemplate({
                Notification: flowNotification,
                Users: users
            }));
    };

    /**
     * Displays the Add Notification modal
     */
    var showCreateNotificationModal = function (button) {
        $('#edit-notification-modal').modal('show');

        renderEditFlowNotificationModal({});
    };

    /**
     * Displays the Add Notification modal
     */
    var saveNotification = function (button) {
        var messageText = $('#flow-notification-message').val();
        var messageUser = $('#flow-notification-user').val();
        var messageSms = $('#flow-notification-sms').val();
        var messageEmail = $('#flow-notification-email').val();

        $('#edit-notification-modal').modal('hide');
        flow.saveNotification();
    };

    /**
     * Displays the Delete Notification modal
     */
    var showDeleteNotificationModal = function (button) {
        var deleteNotification = confirm('Delete message?');

        if (deleteNotification) {
            flow.deleteNotification();
        }
    };

    // Public API
    return {
        init: init,

        /**
         * Set the flowId to show in the partial.
         * @param actualFlowId
         */
        setFlowId: function(actualFlowId) {
            flowId = actualFlowId;
        },

        /**
         * List of users for various dropdowns
         * @param {} actualUsers 
         * @returns {} 
         */
        setUsers: function (actualUsers) {
            users = actualUsers;
        },

        getFlow: function() {
            return Flow;
        },

        getSteps: function () {
            return Steps;
        },

        getNotifications: function () {
            return Notifications;
        }
    };
});