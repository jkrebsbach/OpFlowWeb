/**
 * /flow.html page.
 */
define([
    'jquery',
    'handlebars',
    'lightbox',
    'lodash',
    'opflow/model/debrief',
    'opflow/model/flows',
    'opflow/model/bundles',
    'opflow/model/procedures',
    'opflow/model/users',
    'opflow/controller/lightbox-controller',
    'text!opflow/view/flow/app-content-header.html',
    'text!opflow/view/flow/tabs.html',
    'text!opflow/view/flow/flow-notification-template.html'
], function($, hbr, lightBox, lodash, debrief, flows, bundles, procedures, users, lightboxPartial, headerTemplate, tabsTemplate, flowNotificationTemplate) {

    var flowId = null;
    var surgeryId = null;
    var opflowUsers = null;

    var Flow = null;
    var Steps = null;


    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {
        
        // Event handler for add notification to flow step modal dialog button
        $(document).on('click', '.add-message-button', function (e) {
            showCreateNotificationModal($(this));
        });

        // Event handler for delete notification to flow step modal dialog button
        $(document).on('click', '.edit-message-button', function (e) {
            showEditNotificationModal($(this));
        });

        // Event handler for delete notification to flow step modal dialog button
        $(document).on('click', '.delete-message-button', function (e) {
            showDeleteNotificationModal($(this));
        });

        // Event handler for add notification to flow step modal dialog button
        $(document).on('click', '#save-notification-button', function (e) {
            saveNotification($(this));
        });

        users.searchUsers(null, null, function (data) {
            opflowUsers = data;
        });

    };

    var refreshPage = function (successCallback) {
        if (flowId == null || flowId == 0) {
            if (successCallback != null)
                successCallback();
            return;
        } 

        flows.getDetails(flowId, surgeryId, function (data) {
            var flowTemplate = hbr.compile(tabsTemplate);

            var context = {
                flow: data.Flow,
                steps: data.Steps,
                contents: data.Contents,
                notifications: data.Notifications,
                feedbacks: data.Feedback
            };

            Steps = data.Steps;
            Flow = data.Flow;

            var tabContent = flowTemplate(context);
            $('#flow-target').html(tabContent);

            var flowImages = $('.flow-image');
            var surgeryImages = $('.surgery-image');

            $.each(flowImages, function (index, flowImage) {
                var flowImageId = $(flowImage).data('id');
                debrief.getFlowImage(flowId, flowImageId, function(data) {
                    $(flowImage).attr('src', data.DocumentBytes);
                });
            });

            $.each(surgeryImages, function (index, surgeryImage) {
                var surgeryImageId = $(surgeryImage).data('id');
                debrief.getSurgeryImage(surgeryId, surgeryImageId, function(data) {
                    $(surgeryImage).attr('src', data.DocumentBytes);
                });
            });

            // activate first tab
            $('#flow-target ul.nav-tabs li:first').addClass('active');
            $('#flow-target div.tab-content div.tab-pane:first').addClass('active');

            $('#flow-description').html(data.Flow.FlowDescription);

            if (successCallback != null) {
                successCallback();
            }
        });
    };

    var renderEditFlowNotificationModal = function (flowNotification) {
        var editTemplate = hbr.compile(flowNotificationTemplate);

        $('#edit-flow-message-target').html(editTemplate({
            Notification: flowNotification,
            Steps: Steps,
            Users: opflowUsers,
            Roles: window.APP_ROLES_NAMES
        }));

        $('#flow-notification-step').val(flowNotification.StepID);

        if (flowNotification.MessagingUserID != null) {
            // select messaging user ID if appropriate
            $('#flow-notification-user').val(flowNotification.MessagingUserID);
        }
        if (flowNotification.MessagingRoleID != null) {
            // select messaging user ID if appropriate
            $('#flow-notification-role').val(flowNotification.MessagingRoleID);
        }
    };

    /**
     * Displays the Add Notification modal
     */
    var showCreateNotificationModal = function (button) {
        $('#edit-notification-modal').modal('show');

        var notificationType = button.data('type');
        var stepId = button.data('step');

        renderEditFlowNotificationModal({
            NotificationType: notificationType,
            StepID: stepId
        });
    };

    /**
     * Displays the Edit Notification modal
     */
    var showEditNotificationModal = function (button) {
        $('#edit-notification-modal').modal('show');

        var notificationId = button.data('id');
        var stepId = button.data('step');

        var step = _.find(Steps, { StepID: stepId });
        var notification = _.find(step.StepNotifications, { FlowMessageID: notificationId });

        renderEditFlowNotificationModal(notification);
    };

    /**
     * Displays the Add Notification modal
     */
    var saveNotification = function (button) {
        var messageText = $('#flow-notification-message').val();
        var messageUser = $('#flow-notification-user').val();
        var messageRole = $('#flow-notification-role').val();
        var messageSms = $('#flow-notification-sms').val();
        var messageEmail = $('#flow-notification-email').val();
        var stepId = $('#flow-notification-step').val();

        var notificationId = button.data('id');

        if (notificationId == '') {
            var notificationType = button.data('type');

            flows.createNotification(flowId, stepId, notificationType, 
                messageText,messageUser,messageRole,messageSms,messageEmail,
                function() {
                    $('#edit-notification-modal').modal('hide');
                    refreshPage();
                });
        } else {
            flows.editNotification(notificationId, 
                messageText, stepId,messageUser,messageRole,messageSms,messageEmail,
                function() {
                    $('#edit-notification-modal').modal('hide');
                    refreshPage();
                });
        }

    };

    /**
     * Displays the Delete Notification modal
     */
    var showDeleteNotificationModal = function (button) {
        var deleteNotification = confirm('Delete message?');

        var flowNotificationId = button.data('id');

        if (deleteNotification) {
            flows.deleteNotification(flowNotificationId,
                function () {
                    $('#edit-notification-modal').modal('hide');
                    refreshPage();
                });
        }
    };

    // Initialize the page.
    init();

    // Public API
    return {
        refreshPage: refreshPage,

        /**
         * Set the flowId to show in the partial.
         * @param actualFlowId
         */
        setFlowId: function(actualFlowId) {
            flowId = actualFlowId;
        },

        /**
         * Set the flowId to show in the partial.
         * @param actualFlowId
         */
        setSurgeryId: function (actualSurgeryId) {
            surgeryId = actualSurgeryId;
        },

        getFlow: function() {
            return Flow;
        },

        getSteps: function () {
            return Steps;
        }
    };
});