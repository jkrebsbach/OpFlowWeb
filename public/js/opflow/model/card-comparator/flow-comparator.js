define([
    'jquery',
    'handlebars',
    'opflow/model/card-comparator/flow',
    'text!opflow/view/card-comparison/steps.html'
], function (
    $,
    hbr,
    flow,
    stepsTemplate
    ) {

    // Common members for all card comparators

    // Card A
    var a = flow.newInstance();

    // Card B
    var b = flow.newInstance();


    // Steps template
    var compiledStepsTemplate = hbr.compile(stepsTemplate);

    /**
     * Refresh the comparison
     * @private
     */
    var _refresh = function() {
        if (a.getId() == null || b.getId() == null) {
            return;
        }

        // Re-populate the flow steps for both flows.
        $('#flow-a-details-target').html(compiledStepsTemplate({ steps: a.getSteps() }));
        $('#flow-b-details-target').html(compiledStepsTemplate({ steps: b.getSteps() }));
    };

    // Public API
    return {

        /**
         * Load a flow into the comparator
         * @param flowId
         */
        loadFlowA: function(flowId) {
            a.load(flowId, _refresh);
        },

        /**
         * Load a card into the comparator
         * @param flowId
         */
        loadFlowB: function(flowId) {
            b.load(flowId, _refresh);
        },

        getFlowA: function() {
            return a;
        },

        getFlowB: function() {
            return b;
        }
    };
});