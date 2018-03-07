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

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // TODO: Update with actual data
        var flowId = 1;

        // Load initial data on page load
        // TODO: Replace hard-coded parameters with actual data
        flows.getInstructions(flowId, 1, 1,  function(instructions) {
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
                    });
                });
            });
        });
    };
    // Public API
    return {
        init: init
    };
});