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

        flowPartial.init();

        // TODO: Update with actual data
        var flowId = 1;



        // Populate page header
        flows.get(flowId, 1, 2, 3, function(data) {

            bundles.findBySpecialtyId(4, function(bundles) {
                data.bundles = bundles;

                procedures.findBySpecialtyId(4, function(procedures) {
                    data.procedures = procedures;
                    data.opflow = OpFlow;
                    // Asynchronously load, compile, and display the content-app-header template for this page.
                    var compiledHeader = hbr.compile(headerTemplate);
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