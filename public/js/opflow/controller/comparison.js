/**
 * /comparison.html page.
 */
define([
    'jquery',
    'handlebars',
    'bootstrap',
    'opflow/controller/card-comparison-partials/card-selector',
    'opflow/model/card-comparator/comparator',
    'opflow/model/cards',
    'opflow/model/card-comparator/flow-comparator',
    'opflow/model/flows'
], function(
    $,
    hbr,
    bs,
    cardSelectorController,
    cardComparatorModel,
    cards,
    flowComparator,
    flowModel
    ) {


    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        var $cardItemsTarget = $('#card-items-target');

        var $selectorTargets = $('.card-selector-target');

        // Instantiate and render the two card selector objects.
        var cardASelectorController = new cardSelectorController.newInstance($('#card-1-selector-target'), 1);
        var cardBSelectorController = new cardSelectorController.newInstance($('#card-2-selector-target'), 2);
        cardASelectorController.renderTemplate();
        cardBSelectorController.renderTemplate();

        // Refresh the card comparator when a new card is selected.
        $selectorTargets.on('change', '.selector-card', function(e) {
            $(this).trigger('card-selected');
        });
        $selectorTargets.on('card-selected', '.selector-card', function(e) {
            var $this = $(this);
            if ($this.closest('.card-selector-target').data('card-side') == 'a') {
                cardComparatorModel.loadCardA($this.val());
            } else {
                cardComparatorModel.loadCardB($this.val());
            }
        });

        // Refreshes the flow comparator when a new flow is selected.
        var $flowSelectors = $('.selector-flow');
        $flowSelectors.on('change', function(e) {
            $(this).trigger('flow-selected');
        });
        $flowSelectors.on('flow-selected', function(e) {
            var $this = $(this);
            if ($this.attr('id') == 'card-a-flow') {
                // Load flow into side A
                flowComparator.loadFlowA($this.val());
            } else {
                // Load flow into side B
                flowComparator.loadFlowB($this.val());
            }
        });


        // Event handler for Update Card Item Open Quantity buttons
        $cardItemsTarget.on('click', '.update-open-quantity', function(e) {
            e.preventDefault();
            var $this = $(this);
            var $row = $this.parent().parent();
            updateOpenQuantity(
                $this.data('card-id'),
                $this.data('item-id'),
                $this.data('quantity'),
                $row.find('.open-quantity.side-' + $this.data('update-side')),
                $this,
                $row.find('.update-open-quantity'),
                $row
            );
        });

        // Event handler for Update Card Item Hold Quantity buttons
        $cardItemsTarget.on('click', '.update-hold-quantity', function(e) {
            e.preventDefault();
            var $this = $(this);
            var $row = $this.parent().parent();
            updateHoldQuantity(
                $this.data('card-id'),
                $this.data('item-id'),
                $this.data('quantity'),
                $row.find('.hold-quantity.side-' + $this.data('update-side')),
                $this,
                $row.find('.update-hold-quantity'),
                $row
            );
        });

        // Event handler to copy an item from one card to another
        $cardItemsTarget.on('click', '.copy-item', function(e) {
            e.preventDefault();
            var $this = $(this);
            var $row = $this.parent().parent();
            addCardItem(
                $this.data('card-id'),
                $this.data('item-id'),
                $this.data('open-quantity'),
                $this.data('hold-quantity'),
                $row,
                $this.data('update-side'),
                $this.data('item-description')
            );
        });

        // Event handler for Copy Instruction button
        var $flowDetails = $('.flow-details');
        $flowDetails.on('click', '.copy-instruction-btn', function(e) {
            e.preventDefault();
            var $btn = $(e.target);
            var $container = $(this).closest('.flow-details');
            var smartPhraseId = $btn.data('smartphrase-id');
            var validFlowSteps = [];
            var copyToFlowId;

            var $copyToFlowBtn = $('#copy-to-flow-btn');
            $copyToFlowBtn.off();

            if ($container.attr('id') == 'flow-a-details-target') {
                copyToFlowId = flowComparator.getFlowB().getId();
                validFlowSteps = flowComparator.getFlowB().getSteps();
            } else {
                copyToFlowId = flowComparator.getFlowA().getId();
                validFlowSteps = flowComparator.getFlowA().getSteps();
            }

            // Ask which step to apply the instruction to and display the modal.  Select the currently visible step by default.
            var $flowStepsSelect = $('#flow-steps');
            $flowStepsSelect.find('option').remove();
            $.each(validFlowSteps, function() {
                var html = '<option value="' + this.StepID + '">' + this.StepDescription + '</option>';
                $flowStepsSelect.append(html);
            });
            $flowStepsSelect.val($('input[name=steps-radio]:checked').val());
            $('.copy-type').text('instruction');
            $('#copy-instruction-modal').modal('show');

            // Event handler for Copy To Flow button
            $('#copy-to-flow-btn').on('click', function(e) {
                e.preventDefault();
                flowModel.addInstruction(
                    copyToFlowId,
                    smartPhraseId,
                    $flowStepsSelect.val(),
                    function() {

                        // Refresh list of instructions for the card to which the instruction was copied.
                        if ($container.attr('id') == 'flow-a-details-target') {
                            flowComparator.loadFlowB(copyToFlowId);
                        } else {
                            flowComparator.loadFlowA(copyToFlowId);
                        }
                    },
                    function(data) {
                        alert(data.responseText);
                    }
                );
            });
        });

        // Event handler for Copy All Instructions button click
        $flowDetails.on('click', '.copy-all', function(e) {
            e.preventDefault();
            var $container = $(this).closest('.flow-details');
            var smartPhraseIds = [];
            var validFlowSteps = [];
            var copyToFlowId;

            var $copyToFlowBtn = $('#copy-to-flow-btn');
            $copyToFlowBtn.off();

            if ($container.attr('id') == 'flow-a-details-target') {
                copyToFlowId = flowComparator.getFlowB().getId();
                validFlowSteps = flowComparator.getFlowB().getSteps();
            } else {
                copyToFlowId = flowComparator.getFlowA().getId();
                validFlowSteps = flowComparator.getFlowA().getSteps();
            }

            // Ask which step to apply the instruction to and display the modal.  Select the currently visible step by default.
            var $flowStepsSelect = $('#flow-steps');
            $flowStepsSelect.find('option').remove();
            $.each(validFlowSteps, function() {
                var html = '<option value="' + this.StepID + '">' + this.StepDescription + '</option>';
                $flowStepsSelect.append(html);
            });
            $flowStepsSelect.val($('input[name=steps-radio]:checked').val());
            $('.copy-type').text('instruction');
            $('#copy-instruction-modal').modal('show');

            $container.find('.selected-smart-phrase:checked').each(function() {
                smartPhraseIds.push($(this).val());
            });

            // Event handler for Copy To Flow button
            $('#copy-to-flow-btn').on('click', function(e) {
                e.preventDefault();
                flowModel.addBatchInstructions(
                    copyToFlowId,
                    smartPhraseIds,
                    $flowStepsSelect.val(),
                    function() {

                        // Refresh list of instructions for the card to which the instruction was copied.
                        if ($container.attr('id') == 'flow-a-details-target') {
                            flowComparator.loadFlowB(copyToFlowId);
                        } else {
                            flowComparator.loadFlowA(copyToFlowId);
                        }
                    },
                    function(data) {
                        alert(data.responseText);
                    }
                );
            });
        });

        $flowDetails.on('click', '.delete-instruction-btn', function(e) {
            e.preventDefault();
            var $btn = $(e.target);
            var $container = $(this).closest('.flow-details');
            var flowId;

            if ($container.attr('id') == 'flow-a-details-target') {
                flowId = flowComparator.getFlowA().getId();
            } else {
                flowId = flowComparator.getFlowB().getId();
            }

            var reallyDelete = window.confirm('Are you sure you want to remove this instruction?');
            if (!reallyDelete) {
                return;
            }

            flowModel.removeInstruction(flowId, $btn.data('smartphrase-id'), function(data) {
                $btn.closest('tr').remove();
            });
        });

        $flowDetails.on('click', '.select-all-instructions', function(e) {
            var $this = $(this);
            $this.closest('table').find('input.selected-smart-phrase[type="checkbox"]').each(function() {
                $(this).prop('checked', $this.is(':checked'));
            });
        });

        // Event handler for Copy Instruction button
        $flowDetails.on('click', '.copy-image-btn', function(e) {
            e.preventDefault();
            var $btn = $(e.target);
            var $container = $(this).closest('.flow-details');
            var imageId = $btn.data('image-id');
            var validFlowSteps = [];
            var copyToFlowId;

            var $copyToFlowBtn = $('#copy-to-flow-btn');
            $copyToFlowBtn.off();

            if ($container.attr('id') == 'flow-a-details-target') {
                copyToFlowId = flowComparator.getFlowB().getId();
                validFlowSteps = flowComparator.getFlowB().getSteps();
            } else {
                copyToFlowId = flowComparator.getFlowA().getId();
                validFlowSteps = flowComparator.getFlowA().getSteps();
            }

            // Ask which step to apply the instruction to and display the modal.  Select the currently visible step by default.
            var $flowStepsSelect = $('#flow-steps');
            $flowStepsSelect.find('option').remove();
            $.each(validFlowSteps, function() {
                var html = '<option value="' + this.StepID + '">' + this.StepDescription + '</option>';
                $flowStepsSelect.append(html);
            });
            $flowStepsSelect.val($('input[name=steps-radio]:checked').val());
            $('.copy-type').text('image');
            $('#copy-instruction-modal').modal('show');

            // Event handler for Copy To Flow button
            $('#copy-to-flow-btn').on('click', function(e) {
                e.preventDefault();
                flowModel.copyImage(
                    copyToFlowId,
                    imageId,
                    $flowStepsSelect.val(),
                    function() {

                        // Refresh list of instructions for the card to which the instruction was copied.
                        if ($container.attr('id') == 'flow-a-details-target') {
                            flowComparator.loadFlowB(copyToFlowId);
                        } else {
                            flowComparator.loadFlowA(copyToFlowId);
                        }
                    },
                    function(data) {
                        alert(data.responseText);
                    }
                );
            });
        });

        // Event handler for Copy All Instructions button click
        $flowDetails.on('click', '.copy-all-image', function(e) {
            e.preventDefault();
            var $container = $(this).closest('.flow-details');
            var imageIds = [];
            var validFlowSteps = [];
            var copyToFlowId;

            var $copyToFlowBtn = $('#copy-to-flow-btn');
            $copyToFlowBtn.off();

            if ($container.attr('id') == 'flow-a-details-target') {
                copyToFlowId = flowComparator.getFlowB().getId();
                validFlowSteps = flowComparator.getFlowB().getSteps();
            } else {
                copyToFlowId = flowComparator.getFlowA().getId();
                validFlowSteps = flowComparator.getFlowA().getSteps();
            }

            // Ask which step to apply the instruction to and display the modal.  Select the currently visible step by default.
            var $flowStepsSelect = $('#flow-steps');
            $flowStepsSelect.find('option').remove();
            $.each(validFlowSteps, function() {
                var html = '<option value="' + this.StepID + '">' + this.StepDescription + '</option>';
                $flowStepsSelect.append(html);
            });
            $flowStepsSelect.val($('input[name=steps-radio]:checked').val());
            $('.copy-type').text('image');
            $('#copy-instruction-modal').modal('show');

            $container.find('.selected-image:checked').each(function() {
                imageIds.push($(this).val());
            });

            // Event handler for Copy To Flow button
            $('#copy-to-flow-btn').on('click', function(e) {
                e.preventDefault();
                flowModel.copyBatchImages(
                    copyToFlowId,
                    imageIds,
                    $flowStepsSelect.val(),
                    function() {

                        // Refresh list of instructions for the card to which the instruction was copied.
                        if ($container.attr('id') == 'flow-a-details-target') {
                            flowComparator.loadFlowB(copyToFlowId);
                        } else {
                            flowComparator.loadFlowA(copyToFlowId);
                        }
                    },
                    function(data) {
                        alert(data.responseText);
                    }
                );
            });
        });

        $flowDetails.on('click', '.delete-image-btn', function(e) {
            e.preventDefault();
            var $btn = $(e.target);
            var $container = $(this).closest('.flow-details');
            var flowId;

            if ($container.attr('id') == 'flow-a-details-target') {
                flowId = flowComparator.getFlowA().getId();
            } else {
                flowId = flowComparator.getFlowB().getId();
            }

            var reallyDelete = window.confirm('Are you sure you want to remove this image?');
            if (!reallyDelete) {
                return;
            }

            flowModel.deleteFlowImage($btn.data('image-id'), flowId, function(data) {
                $btn.closest('tr').remove();
            });
        });

        $flowDetails.on('click', '.select-all-images', function(e) {
            var $this = $(this);
            $this.closest('table').find('input.selected-image[type="checkbox"]').each(function() {
                $(this).prop('checked', $this.is(':checked'));
            });
        });

        // User clicked the a step filter.
        $('#steps-target').on('click', 'label', function(e) {
            flowComparator.refresh($(this).find('input').val());
        });
    };

    /**
     * Updates the Hold Quantity for a card item.  Saves changes through the API and updates the user interface.
     * @param cardId
     * @param itemId
     * @param newHoldQuantity
     * @param $elementToUpdate
     * @param $aLinkToRemove
     * @param $bLinkToRemove
     */
    var updateHoldQuantity = function(cardId, itemId, newHoldQuantity, $elementToUpdate, $aLinkToRemove, $bLinkToRemove, $row) {
        // Persist the change to the API
        cards.updateHoldQuantity(cardId, itemId, newHoldQuantity, function(data) {
            $elementToUpdate.text(newHoldQuantity);
            $aLinkToRemove.remove();
            $bLinkToRemove.remove();
            $row.addClass('bg-success-light');
        });
    };

    /**
     * Updates the Open Quantity for a card item.  Saves changes through the API and updates the user interface.
     * @param cardId
     * @param itemId
     * @param newOpenQuantity
     * @param $elementToUpdate
     * @param $aLinkToRemove
     * @param $bLinkToRemove
     * @param $row
     */
    var updateOpenQuantity = function(cardId, itemId, newOpenQuantity, $elementToUpdate, $aLinkToRemove, $bLinkToRemove, $row) {
        // Persist the change to the API
        cards.updateOpenQuantity(cardId, itemId, newOpenQuantity, function(data) {
            $elementToUpdate.text(newOpenQuantity);
            $aLinkToRemove.remove();
            $bLinkToRemove.remove();
            $row.addClass('bg-success-light');
        });
    };

    /**
     * Add an item to a card.
     * @param cardId
     * @param itemId
     * @param openQuantity
     * @param holdQuantity
     * @param $row
     * @param updateSide
     */
    var addCardItem = function(cardId, itemId, openQuantity, holdQuantity, $row, updateSide, itemDescription) {
        cards.addCardItem(cardId, itemId, openQuantity, holdQuantity, function(data) {
            $row.find('.item-description.side-' + updateSide).text(itemDescription);
            $row.find('.open-quantity.side-' + updateSide).text(openQuantity);
            $row.find('.hold-quantity.side-' + updateSide).text(holdQuantity);
            $row.find('.copy-item').remove();
            $row.addClass('bg-success-light');
        });
    };

    init();

    // Public API
    return {};

});