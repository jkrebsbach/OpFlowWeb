/**
 * /cards.html page.
 */
define([
    'jquery',
    'opflow/model/cards',
    'opflow/model/bundles',
    'opflow/model/flows',
    'handlebars',
    'text!opflow/view/card/app-content-header.html',
    'text!opflow/view/card/tabs.html',
    'text!opflow/view/flow-list/app-content-header.html',
    'text!opflow/view/flow-list/list.html',
    'opflow/controller/flow-partial'
], function(
    $,
    cards,
    bundles,
    flows,
    hbr,
    headerTemplate,
    tabsTemplate,
    flowHeaderTemplate,
    flowListTemplate,
    flowPartial
    ) {

    /**
     * Set the default cardId.
     * @type {Number}
     */
    var cardId = null;

    /**
     * Default flow id
     * @type {Number}
     */
    var flowId = 0;

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        cardId = window.getParameterByName('cardId');

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeaderTemplate = hbr.compile(headerTemplate);

        var compiledCardTemplate = hbr.compile(tabsTemplate);
        var compiledCardTemplateContext = {items: []};

        if (cardId == null) {
            // If the request is for a new card, display a blank page.
            $('#tabs-target').html(compiledCardTemplate(compiledCardTemplateContext));
        } else {

            // If the request is for an existing card, fetch card data
            cards.getCardItems(cardId, function(data) {
                compiledCardTemplateContext.items = data;
                $('#tabs-target').html(compiledCardTemplate(compiledCardTemplateContext));
            });

            cards.get(cardId, function(cardData) {
                flowId = cardData[0].TemplateFlowID;
                cards.getUsers(cardId, 1, 1, 1, function(cardUsers) {
                    // TODO: Remove hard-coded specialtyId
                    bundles.findBySpecialtyId(4, function(bundles) {
                        var context = {
                            cardData: cardData[0],
                            cardUsers: cardUsers,
                            bundles: bundles,
                            opflow: OpFlow
                        };

                        // Fetch flow data
                        if (flowId != null && flowId != 0) {
                            flowPartial.setFlowId(flowId);
                            flowPartial.init();
                        }

                        // Insert the compiled app-header-template into the DOM.
                        $('#content-app-heading').html(compiledHeaderTemplate(context));

                    });
                });
            });
        }

        // Event handler for Select Flow modal
        $('#tabs-target').on('click', '#select-flow-modal-link', function(e) {
            showSelectFlowModal();
        });

        // Event handler for Select Flow button
        $('#select-flow-modal').on('click', '.select-flow-button', function(e) {
            assignFlowToCard($(this).data('flow-id'));
        });
    };

    /**
     * Displays the Select Flow modal
     */
    var showSelectFlowModal = function() {
        $('#select-flow-modal').modal('show');
        flows.find(cardId, 1, 1, function(data) {
            var compiledHeaderTemplate = hbr.compile(flowHeaderTemplate);
            $('#flow-list-app-header-target').html(compiledHeaderTemplate);
            var context = { flows: data };
            var compiledListTemplate = hbr.compile(flowListTemplate);
            $('#flow-list-target').html(compiledListTemplate(context));
        });
    };

    /**
     * Assigns a flow to this surgery.
     * @param flowId
     */
    var assignFlowToCard = function(flowId) {
        cards.assignFlow(cardId, flowId, function(data) {
            window.location.reload();
        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});