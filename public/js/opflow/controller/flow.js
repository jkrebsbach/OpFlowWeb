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
    'opflow/controller/flow-partial'
], function($, flows, bundles, procedures, hbr, headerTemplate, flowPartial) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // TODO: Replace test data with actual data
        var flowId = 1;

        flowPartial.setFlowId(flowId);
        flowPartial.init(initializeScreen);

    };

    var initializeScreen = function () {
        var context = {};

        // Populate page header
        bundles.findBySpecialtyId(4, function (bundles) {
            context.bundles = bundles;

            procedures.findBySpecialtyId(4, function (procedures) {
                context.procedures = procedures;
                context.opflow = OpFlow;


                // Asynchronously load, compile, and display the content-app-header template for this page.
                var compiledHeader = hbr.compile(headerTemplate);
                $('#content-app-heading').html(compiledHeader(context));
            });
        });
    }

    // Initialize the page.
    init();

    // Public API
    return {};
});