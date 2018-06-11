define([
    'jquery',
    'handlebars',
    'opflow/model/card-comparator/flow',
    'text!opflow/view/card-comparison/instructions.html',
    'text!opflow/view/card-comparison/steps.html'
], function (
    $,
    hbr,
    flow,
    instructionsTemplate,
    stepsTemplate
    ) {

    // Common members for all card comparators

    // Card A
    var a = flow.newInstance();

    // Card B
    var b = flow.newInstance();

    var compiledInstructionsTemplate = hbr.compile(instructionsTemplate);

    var compiledStepsTemplate = hbr.compile(stepsTemplate);

    /**
     * Refresh the comparison
     * @private
     */
    var _refresh = function(stepId) {
        if (a.getId() == null || b.getId() == null) {
            return;
        }

        // (Note: a.getSteps() and b.getSteps() return the same thing).
        $('#steps-target').html(compiledStepsTemplate({ steps: a.getSteps() }));

        // Re-populate the flow steps for both flows.
        $('#flow-a-details-target').html(compiledInstructionsTemplate({ instructions: a.getInstructions(stepId) }));
        $('#flow-b-details-target').html(compiledInstructionsTemplate({ instructions: b.getInstructions(stepId) }));
    };

    // Public API
    return {

        /**
         * Load a flow into the comparator
         * @param flowId
         */
        loadFlowA: function(flowId) {
            a.load(flowId, function() { _refresh(null) });
        },

        /**
         * Load a card into the comparator
         * @param flowId
         */
        loadFlowB: function(flowId) {
            b.load(flowId, function() { _refresh(null) });
        },

        getFlowA: function() {
            return a;
        },

        getFlowB: function() {
            return b;
        },

        /**
         * Expose the refresh method publicly.
         */
        refresh: _refresh
    };
});