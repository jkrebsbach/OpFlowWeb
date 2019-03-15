define([
    'jquery',
    'lodash',
    'opflow/model/flows'
], function (
    $,
    _,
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

                    flowModel.getDetailsWithoutSurgery(theFlowId,
                        function(data) {
                            flowId = theFlowId;
                            flowDescription = data.Flow.FlowDescription;
                            steps = data.Steps;
                            successCallback();
                        });
                },

                /**
                 * Returns an array of steps
                 * @return {Array}
                 */
                getSteps: function() {
                    return steps;
                },

                /**
                 * Returns a flattened array of instructions for the flow, from all steps, ordered by StepID, FlowInstruction
                 * @return {Array}
                 */
                getComparison: function(stepId) {

                    if (!Array.isArray(steps)) {
                        return [];
                    }

                    // Flatten the array of steps.FlowInstructions.FlowInstructions.
                    var instructions = [];
                    var images = [];
                    for (var i = 0; i < steps.length; i++) {

                        if (!(stepId == null || stepId == '') && steps[i].StepID != stepId) {
                            continue;
                        }

                        var step = steps[i];
                        images = step.FlowImages;
                        
                        if (!Array.isArray(step.RoleInstructions)) {
                            continue;
                        }

                        for (var j = 0; j < step.RoleInstructions.length; j++) {

                            if (!Array.isArray(step.RoleInstructions[j].FlowInstructions)) {
                                continue;
                            }

                            for (var k = 0; k < step.RoleInstructions[j].FlowInstructions.length; k++) {
                                instructions.push({
                                    StepID: step.StepID,
                                    StepDescription: step.StepDescription,
                                    SmartPhraseID: step.RoleInstructions[j].FlowInstructions[k].SmartPhraseID,
                                    StepInstruction: step.RoleInstructions[j].FlowInstructions[k].StepInstruction
                                });
                            }
                        }
                    }

                    return {
                        instructions: _.sortBy(instructions, [function(o) { return (o.StepDescription + o.StepInstruction); }]),
                        images: images
                    };
                },

                /**
                 * Returns the description
                 * @return {*}
                 */
                getDescription: function() {
                    return flowDescription;
                },

                /**
                 * Returns the flow id.
                 * @return {*}
                 */
                getId: function() {
                    return flowId;
                }
            };
        }
    };
});