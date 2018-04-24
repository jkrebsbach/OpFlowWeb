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

    var flowId = null;

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        initializeUpdateFlowModal();

        flowId = window.getParameterByName('flowId');

        flowPartial.setFlowId(flowId);
        flowPartial.init(initializeScreen);

        $('#content-app-heading').on('click', '#update-flow-btn', function(e) {
            e.preventDefault();
            $('#update-flow-modal').modal('show');
        });

        if (flowId == null) {
            $('#update-flow-modal').modal('show');
        }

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
    };

    /**
     * Register event listeners for the Update Flow modal.
     */
    var initializeUpdateFlowModal = function() {

        // Persist changes to the database
        $('#save-flow-btn').on('click', function() {

            var $flowName = $('#flow-name');
            var $flowDuration = $('#flow-duration');

            var flowObject = {
                FlowDescription: $flowName.val(),
                TotalMinutes: $flowDuration.val()
            };

            /**
             * Reloads the page for the specified cardId.
             * @param newFlowId
             */
            var reloadPage = function(newFlowId) {
                window.setTimeout(function() {
                    window.location = '/flow.html?flowId=' + newFlowId;
                }, 200);
            };

            if (flowId != null) {
                flowObject.FlowID = flowId;
                flows.update(flowId, flowObject, reloadPage);
            } else {
                flows.save(flowObject, reloadPage);
            }
        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});