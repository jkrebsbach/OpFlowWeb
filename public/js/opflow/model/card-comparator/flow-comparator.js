define([
    'jquery',
    'handlebars',
    'opflow/model/card-comparator/flow'
], function (
    $,
    hbr,
    flow,
    itemsTemplate
    ) {

    // Common members for all card comparators

    // Card A
    var a = flow.newInstance();

    // Card B
    var b = flow.newInstance();

    /**
     * Refresh the comparison
     * @private
     */
    var _refresh = function() {
        console.log(a.getInstructions());
        console.log(b.getInstructions());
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
        }
    };
});