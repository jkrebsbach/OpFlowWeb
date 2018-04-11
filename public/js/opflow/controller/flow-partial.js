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

    function flowPartial() {
        return {
            Instructions: null
        };
    }

    var flowId = null;
    var Flow = null;
    var Instructions = null;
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
                items: data.Instructions,
                contents: data.Contents,
                notifications: data.Notifications,
                feedbacks: data.Feedback
            };

            Flow = data.Flow;
            Instructions = data.Instructions;
            Contents = data.Contents;
            Notifications = data.Notifications;
            Feedback = data.Feedback;

            $('#flow-target').html(flowTemplate(context));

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

        getInstructions: function () {
            return Instructions;
        },

        getNotifications: function () {
            return Notifications;
        }
    };
});