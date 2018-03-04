/**
 * /flow.html page.
 */
define([
    'jquery',
    'opflow/model/flows',
    'opflow/model/bundles',
    'opflow/model/procedures',
    'handlebars',
    'text!opflow/view/flow/app-content-header.html'
], function($, flows, bundles, procedures, hbr, template) {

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
                        var flowTemplate = hbr.compile($('#flow-template').html());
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

        // Populate page header
        flows.get(flowId, 1, 2, 3, function(data) {

            bundles.findBySpecialtyId(4, function(bundles) {
                data.bundles = bundles;

                procedures.findBySpecialtyId(4, function(procedures) {
                    data.procedures = procedures;
                    console.log(data.procedures);
                    // Asynchronously load, compile, and display the content-app-header template for this page.
                    var compiledHeader = hbr.compile(template);
                    $('#content-app-heading').html(compiledHeader(data));
                });
            });


        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});