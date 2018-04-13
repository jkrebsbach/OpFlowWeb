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
    'text!opflow/view/flow/tabs.html'
], function($, flows, bundles, procedures, hbr, headerTemplate, tabsTemplate) {

    var flowId = null;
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

        if (flowId == null) {
            $('#flow-description').html('No flow assigned to surgery');
            return;
        }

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