/**
 * /card-list.html page.
 */
define([
    'jquery',
    'handlebars',
    'select2',
    'opflow/model/cards',
    'opflow/model/bundles',
    'text!opflow/view/card-list/app-content-header.html',
    'text!opflow/view/card-list/list.html'
], function ($, hbr, select2, cards, bundles, headerTeamplate, listTemplate) {

    /**
     * Initialize the page.
     * @return void
     */

    var userSelect = false;

    var init = function() {

        // Load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(headerTeamplate);

        cards.fetchCardListHeaderDropdownsData(function(data) {
            var context = { users: data };
            $('#content-app-heading').html(compiledHeader(context));
            $('#card-list-app-header-target').html(compiledHeader(context));

            // Default user search to authenticated user when applicable
            $('#card-search-user-id').val(OpFlow.AuthorizedUser.UserID);
            refreshBundleList($('#card-search-user-id'));

            $('.select2').select2({});
        });

        $('#card-list-target').on('click', '.select-card-row', function() {
            window.location.pathName = '/card.html?cardId=' + $(this).data('card-id');
        });

        $('#content-app-heading, #select-card-modal').on('change', '#card-search-user-id', function(e) {
            refreshBundleList($(this));
        });

        $('#content-app-heading, #select-card-modal').on('change', '#card-search-bundle-id', function (e) {
            searchCards($(this));
        });

        $('#content-app-heading, #select-card-modal').on('change', 'input[type=checkbox]', function (e) {
            searchCards($(this));
        });

        $('.select2Theme').select2();

        // Event handler for Delete Card button
        $('#card-list-target').on('click', '.delete-card-button', function (e) {
            e.preventDefault();
            deleteCard($(this).data('card-id'));
        });

        // Event handler for Search Cards button
        $('#content-app-heading').on('click', '#search-cards', function(e) {
            e.preventDefault();
            searchCards();
        });
    };

    var refreshBundleList = function(surgeonSelect, executeSearch) {
        var specialtyId = surgeonSelect.find('option:selected').data('specialty-id');
        var bundleSelect = $('#card-search-bundle-id');

        if (specialtyId == null)
            return;

        bundles.findBySpecialtyId(specialtyId, function(bundles) {
            bundleSelect.empty();
            bundleSelect.append('<option>Select One</option >');

            $.each(bundles, function () {
                bundleSelect.append('<option value="' + this.BundleID + '">' + this.BundleDescription + '</option>');
            });

            searchCards();
        });
    };

    var searchCards = function() {
        cards.search(
            null,
            $('#card-search-user-id').val(),
            $('#card-search-bundle-id').val(),
            function(data) {

                // Reload the list of cards.
                var context = { cards: data, userSelect: userSelect, opflow: OpFlow, newCardButton: false };
                var compiledListTemplate = hbr.compile(listTemplate);
                $('#card-list-target').html(compiledListTemplate(context));
            });
    };

    var deleteCard = function (cardId) {
        var proceed = confirm('Delete this card?  This may affect any related surgeries or flows.');

        if (!proceed)
            return;

        cards.delete(cardId, function(data) {
            searchCards();
        });
    };

    // Initialize the page.
    init();

    // Public API
    return {
        showSurgerySelectCard: function (surgeonId, bundleId) {
            userSelect = true;

            var surgeonSelect = $('#card-search-user-id');
            var bundleSelect = $('#card-search-bundle-id');
            surgeonSelect.val(surgeonId);
            var specialtyId = surgeonSelect.find('option:selected').data('specialty-id');
            
            if (specialtyId == null)
                return;

            bundles.findBySpecialtyId(specialtyId, function (bundles) {
                bundleSelect.empty();
                bundleSelect.append('<option>Select One</option >');

                $.each(bundles, function () {
                    bundleSelect.append('<option value="' + this.BundleID + '">' + this.BundleDescription + '</option>');
                });

                bundleSelect.val(bundleId);

                searchCards();
            });
        }
    }
});