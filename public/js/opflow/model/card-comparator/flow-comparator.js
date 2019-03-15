define([
    'jquery',
    'handlebars',
    'opflow/model/card-comparator/flow',
    'text!opflow/view/card-comparison/instructions.html',
    'text!opflow/view/card-comparison/steps.html',
    'opflow/model/flows'
], function (
    $,
    hbr,
    flow,
    instructionsTemplate,
    stepsTemplate,
    flowModel
    ) {

    // Common members for all card comparators

    // Card A
    var a = flow.newInstance();

    // Card B
    var b = flow.newInstance();

    var compiledInstructionsTemplate = hbr.compile(instructionsTemplate);

    var compiledStepsTemplate = hbr.compile(stepsTemplate);

    var initialized = false;

    /**
     * Initialize the flow comparator.
     * @return void
     */
    var init = function() {
        if (initialized) {
            return;
        }

        flowModel.getSteps(function(data) {
            $('#steps-target').html(compiledStepsTemplate({ steps: data }));
            $('#step-filter-radios').children('label').first().trigger('click');
        });

        initialized = true;
    };

    /**
     * Refresh the comparison
     * @private
     */
    var _refresh = function(stepId) {
        if (a.getId() == null || b.getId() == null) {
            return;
        }

        // Re-populate the flow steps for both flows.
        $('#flow-a-details-target').html(compiledInstructionsTemplate( a.getComparison(stepId) ));
        $('#flow-b-details-target').html(compiledInstructionsTemplate( b.getComparison(stepId) ));

        var flowImages = $('img.flow-image');
        $.each(flowImages,
            function (index, flowImage) {
                var flowImageId = $(flowImage).data('id');
                var flowId;
                if ($(flowImage).closest('.flow-details').attr('id') == 'flow-a-details-target')
                    flowId = a.getId();
                else
                    flowId = b.getId();

                flowModel.getFlowImage(flowId,
                    flowImageId,
                    function (data) {
                        $(flowImage).attr('src', data.DocumentBytes);
                    });
            });
    };

    // Public API
    return {

        /**
         * Load a flow into the comparator
         * @param flowId
         */
        loadFlowA: function(flowId) {
            init();
            a.load(flowId, function() { _refresh($('input[name=steps-radio]:checked').val()) });
        },

        /**
         * Load a card into the comparator
         * @param flowId
         */
        loadFlowB: function(flowId) {
            init();
            b.load(flowId, function() { _refresh($('input[name=steps-radio]:checked').val()) });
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