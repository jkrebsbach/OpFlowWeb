/**
 * /card-list.html page.
 */
define([
    'jquery',
    'opflow/model/cards',
    'opflow/model/bundles',
    'handlebars',
    'text!opflow/view/card-list/app-content-header.html',
    'text!opflow/view/card-list/list.html'
], function($, cards, bundles, hbr, headerTeamplate, listTemplate) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(headerTeamplate);

        cards.fetchCardListHeaderDropdownsData(function(data) {
            var context = { users: data };
            $('#content-app-heading').html(compiledHeader(context));

            // Default user search to authenticated user when applicable
            $('#card-search-user-id').val(OpFlow.AuthorizedUser.UserID);
            refreshBundleList($('#card-search-user-id'));
        });

        // Asynchronouly load cards from the api
        cards.find(function(data) {
            var context = { cards: data, userSelect: false, opflow: OpFlow, newCardButton: true };
            var compiledListTemplate = hbr.compile(listTemplate);
            $('#cards-list-target').html(compiledListTemplate(context));

        });

        $('#cards-list-target').on('click', '.select-card-row', function() {
            window.location.pathName = '/card.html?cardId=' + $(this).data('card-id');
        });

        $('#content-app-heading').on('change', '#card-search-user-id', function(e) {
            refreshBundleList($(this));
        });

        // Event handler for Search Cards button
        $('#content-app-heading').on('click', '#search-cards', function(e) {
            e.preventDefault();

            cards.search(
                $('#card-search-user-id').val(),
                $('#card-search-bundle-id').val(),
                function (data) {

                // Reload the list of cards.
                var context = { cards: data, userSelect: false, opflow: OpFlow, newCardButton: true };
                var compiledListTemplate = hbr.compile(listTemplate);
                console.log(context);
                $('#cards-list-target').html(compiledListTemplate(context));

                if (data.length == 0) {
                    alert('No results for the provided criteria.');
                }
            });
        });

    };

    var refreshBundleList = function(surgeonSelect) {
        var specialtyId = surgeonSelect.find('option:selected').data('specialty-id');
        var bundleSelect = $('#card-search-bundle-id');

        bundles.findBySpecialtyId(specialtyId, function(bundles) {
            bundleSelect.empty();
            bundleSelect.append('<option>Select One</option >');

            $.each(bundles, function () {
                bundleSelect.append('<option value="' + this.BundleID + '">' + this.BundleDescription + '</option>');
            });
        });
    }

    // Initialize the page.
    init();

    // Public API
    return {};
});