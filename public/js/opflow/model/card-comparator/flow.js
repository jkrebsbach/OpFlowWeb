define([
    'jquery',
    'opflow/model/flows'
], function (
    $,
    flowModel
    ) {

    // Common members for all card comparators



    // Public API
    return {

        /**
         * Create a new instance of a Card object and return its public API.
         * @return {Object}
         */
        newInstance: function() {

            // Private members for an instance of a card comparator object

            var flowId = null;
            var flowDescription = null;

            // Steps belonging to this flow.
            var steps = [];

            // Instructions belonging to this flow.
            var instructions = [];

            // Public API for an instance of a card comparator object.

            return {

                /**
                 * Loads a flow from the API and executes the success callback function.
                 * @param theFlowId
                 * @param successCallback
                 */
                load: function(theFlowId, successCallback) {

                    // Clear any old data
                    flowId = null;
                    flowDescription = null;
                    steps = [];

                    if (theFlowId == null) {
                        return;
                    }

                    flowModel.getDetailsWithoutSurgery(theFlowId, function(data) {
                        flowId = theFlowId;
                        flowDescription = data.Flow.FlowDescription;
                        steps = data.Steps;
                        instructions = data.Instructions;
                        successCallback();
                    });
                },

                /**
                 * Returns the steps array
                 * @return {Array}
                 */
                getSteps: function() {
                    return steps;
                },

                /**
                 * Returns the description
                 * @return {*}
                 */
                getDescription: function() {
                    return flowDescription;
                },

                /**
                 * Return an array of instructions for this flow, or null if none exist.
                 * @return {Array}|{null}
                 */
                getInstructions: function() {
                    return instructions;
                },

                /**
                 * Returns the flow id.
                 * @return {*}
                 */
                getId: function() {
                    return flowId;
                }
            }
        }
    };
});