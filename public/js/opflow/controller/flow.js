/**
 * /flow.html page.
 */
define([
    'jquery',
    'opflow/model/flows',
    'handlebars',
    'text!opflow/view/flow/app-content-header.html'
], function($, flows, hbr, template) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // TODO: Update with actual data
        var flowId = 1;

        // Load initial data on page load
        // TODO: Replace hard-coded parameters with actual data
        flows.getInstructions(flowId, 1, 1,  function(data) {
            // Load, compile, and display the data for this flow.
            var flowTemplate = hbr.compile($('#flow-template').html());
            var context = { items: data };
            $('#flow-target').html(flowTemplate(context));
        });

        // Populate page header
        flows.get(flowId, 1, 1, 1, function(data) {
            console.log(data);
            // Asynchronously load, compile, and display the content-app-header template for this page.
            var compiledHeader = hbr.compile(template);
            $('#content-app-heading').html(compiledHeader);
        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});