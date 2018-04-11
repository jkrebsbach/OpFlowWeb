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

    var flowId = 1;


    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        if (flowId == null) {
            $('#flow-description').html('No flow assigned to surgery');
            return;
        }

        flows.getInstructions(flowId, function(instructions) {
            flows.getNotifications(flowId, 1, 1, 1, function(notifications) {
                flows.getFeedback(flowId, 1, 1, 1, function(feedbacks) {
                    flows.getContent(flowId, 1, 1, 1, function(contents) {
                        var flowTemplate = hbr.compile(tabsTemplate);
                        var context = {
                            items: instructions,
                            contents: contents,
                            notifications: notifications,
                            feedbacks: feedbacks
                        };
                        $('#flow-target').html(flowTemplate(context));

                        flows.get(flowId, function(data) {
                            $('#flow-description').html(data.FlowDescription);
                        });

                    });
                });
            });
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
        }
    };
});