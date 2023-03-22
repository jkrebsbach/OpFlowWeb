/**
 * /stepadmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'lodash',
    'datepicker',
    'select2',
    'opflow/model/cards',
    'opflow/model/procedure-profile',
    'opflow/model/specialty',
    'opflow/model/item-rationalization',
    'text!opflow/view/procedure-group-admin/app-content-header.html',
    'text!opflow/view/procedure-group-admin/modal-template.html',
    'text!opflow/view/procedure-group-admin/card-search-list.html',
    'text!opflow/view/procedure-group-admin/list.html'],
    function ($, hbr, moment, lodash, datepicker, select2, cards, procedureProfile, specialty, itemRationalization,
        headerTemplate, modalTemplate, cardSearchListTemplate, listTemplate) {

        var compiledHeaderTemplate = hbr.compile(headerTemplate);
        var compiledModalTemplate = hbr.compile(modalTemplate);
        var compiledCardSearchListTemplate = hbr.compile(cardSearchListTemplate);
        var compiledListTemplate = hbr.compile(listTemplate);

        var init = function () {

            $('#filter-content').on('click', '#filter-btn', filterProcedureGroup);
            $('#filter-content').on('click', '#new-group-btn', createProcedureGroup);

            $('#search-list-target').on('click', '.add-specialty-btn', showAddSpecialty);
            $('#search-list-target').on('click', '.add-procedure-profile-btn', showAddProcedureProfile);
            $('#search-list-target').on('click', '.add-pp-card-btn', showAddProcedureProfileCard);
            $('#search-list-target').on('click', '.add-card-btn', showAddCard);
            $('#search-list-target').on('click', '.add-category-btn', showAddCategory);

            $('#procedure-group-modal-pnl').on('click', '#save-specialty-btn', confirmAddSpecialty);
            $('#procedure-group-modal-pnl').on('click', '#save-procedure-profile-btn', confirmAddProcedureProfile);
            $('#procedure-group-modal-pnl').on('click', '#save-card-btn', confirmAddCard);
            $('#procedure-group-modal-pnl').on('click', '#filter-card-btn', filterCardList);
            $('#procedure-group-modal-pnl').on('click', '.card-filter-all-chk', toggleCardListCheckAll);
            $('#procedure-group-modal-pnl').on('click', '#save-category-btn', confirmAddCategory);
            $('#procedure-group-modal-pnl').on('click', '#add-category-btn', confirmAddCategory);

            $('#search-list-target').on('click', '.remove-group-btn', removeCardCategory);
            $('#search-list-target').on('click', '.remove-specialty-btn', removeSpecialty);
            $('#search-list-target').on('click', '.remove-procedure-profile-btn', removeProcedureProfile);
            $('#search-list-target').on('click', '.remove-card-btn', removeCard);
            $('#search-list-target').on('click', '.remove-pp-card-btn', removeProcedureProfileCard);

            $('#search-list-target').on('click', '.category-row .toggle', toggleCategory);

            refreshPage();
        };

        var refreshPage = function () {
            $('#please-wait-modal').modal('show');

            cards.getCardCategoryDetails(function (data) {
                $('#please-wait-modal').modal('hide');

                cardCategories = data.CardCategories;

                $('#filter-content').html(compiledHeaderTemplate(data));
                $('#procedure-group-modal-pnl').html(compiledModalTemplate(data));
                $('#search-list-target').html(compiledListTemplate(data.CardCategories));


                $('#filter-content .select2').select2({ width: '400px' });
                setupCardPicker($('#filter-content .card-select'));
            });
        };

        var setupCardPicker = function ($select) {
            $select.val('')
                .select2({
                    width: '400px',
                    ajax: {
                        delay: 250,
                        url: OpFlow.ApiBaseUrl + '/api/card/cardsPaged?additionalData=PG',
                        headers: {
                            'Authorization': 'Bearer ' + localStorage.access_token,
                            'Content-Type': 'application/json'
                        }
                    }
                });
        };

        var createProcedureGroup = function (e) {
            e.preventDefault();

            $('#profile-group-name').val('');

            $('#card-category-modal').modal('show');
        };

        var filterProcedureGroup = function (e) {
            e.preventDefault();

            var cardCategoryId = $('#procedure-group').val();
            var specialtyId = $('#specialty').val();
            var procedureProfileId = $('#procedure-profile').val();
            var cardId = $('#card').val();
            var surgeonId = $('#surgeon').val();

            $('#please-wait-modal').modal('show');
            cards.filterCardCategoryDetails(cardCategoryId, specialtyId, procedureProfileId, cardId, surgeonId, function (data) {
                $('#please-wait-modal').modal('hide');

                $('#search-list-target').html(compiledListTemplate(data));
            });
        };

        var showAddSpecialty = function (e) {
            e.preventDefault();

            $tr = $(this).closest('tr');

            var cardCategoryId = $tr.data('card-category');
            var name = $tr.data('name');

            $('#add-specialty-modal').find('.modal-title').html(`Add Specialty to Procedure Group ${name}`);

            $('#save-specialty-btn').data('card-category', cardCategoryId);

            $('#add-specialty-modal').modal('show');
        };

        var showAddProcedureProfile = function (e) {
            e.preventDefault();

            $tr = $(this).closest('tr');

            var cardCategoryId = $tr.data('card-category');
            var name = $tr.data('name');

            $('#add-procedure-profile-modal').find('.modal-title').html(`Add OPP to Procedure Group ${name}`);

            $('#save-procedure-profile-btn').data('card-category', cardCategoryId);

            $('#add-procedure-profile-modal').modal('show');
        };

        var showAddProcedureProfileCard = function (e) {
            e.preventDefault();

            $tr = $(this).closest('tr');

            var procedureProfileId = $tr.data('procedure-profile');
            var name = $tr.data('name');
            $('#save-card-btn').data('procedure-profile', procedureProfileId);
            $('#save-card-btn').data('mode', 'pp');

            $('#add-card-modal').find('.modal-title').html(`Add Card to OPP ${name}`);

            $('#add-card-modal').modal('show');
            $('#filter-card-pnl').html('');

            setupCardPicker($('#add-card-modal .card-select'));
        };

        var showAddCard = function (e) {
            e.preventDefault();

            $tr = $(this).closest('tr');

            var cardCategoryId = $tr.data('card-category');
            var name = $tr.data('name');
            $('#save-card-btn').data('card-category', cardCategoryId);
            $('#save-card-btn').data('mode', 'cc');

            $('#add-card-modal').find('.modal-title').html(`Add Card to Procedure Group ${name}`);

            $('#add-card-modal').modal('show');
            $('#filter-card-pnl').html('');

            setupCardPicker($('#add-card-modal .card-select'));
        };

        var showAddCategory = function (e) {
            e.preventDefault();

            var $tr = $(this).closest('tr');
            var cardId = $tr.data('card');
            $('#save-category-btn').data('card', cardId);

            $('#add-category-modal').modal('show');
        };

        var confirmAddSpecialty = function (e) {
            e.preventDefault();

            var cardCategoryId = $(this).data('card-category');
            var specialtyId = $('#add-specialty-modal .specialty-select').val();

            $('#add-specialty-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            specialty.addProcedureGroup(specialtyId, cardCategoryId, function (data) {
                filterProcedureGroup(e);
            });
        };

        var confirmAddProcedureProfile = function (e) {
            e.preventDefault();

            var cardCategoryId = $(this).data('card-category');
            var procedureProfileId = $('#add-procedure-profile-modal .procedure-profile-select').val();

            $('#add-procedure-profile-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            cards.addProcedureProfileCardCategory(procedureProfileId, cardCategoryId, function (data) {
                filterProcedureGroup(e);
            });
        }

        var confirmAddCard = function (e) {
            e.preventDefault();

            var cardCategoryId = $(this).data('card-category');
            var procedureProfileId = $(this).data('procedure-profile');
            var mode = $(this).data('mode');
            var cardId = $('#add-card-modal .card-select').val();

            if (cardId == null) cardId = [];

            var tblCards = $('.card-filter-chk').filter(':checked');
            var $tblCardIds = tblCards.map(idx => {
                return $(tblCards[idx]).data('id')
            });

            cardId = cardId.concat($tblCardIds.toArray());

            if (cardId.length == 0) {
                alert('No cards selected');
                return;
            }

            $('#add-card-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            if (mode == 'pp') {
                procedureProfile.updateProcedureProfileCardList(procedureProfileId, cardId, function (data) {
                    filterProcedureGroup(e);
                });
            } else {
                itemRationalization.insertCardCategoryXRef(cardCategoryId, cardId, function (data) {
                    filterProcedureGroup(e);
                });
            }
        };

        var filterCardList = function (e) {
            e.preventDefault();

            var searchText = $('#card-filter').val();
            if (searchText == '') return;

            $('#filter-card-btn').hide();
            cards.search(null, null, searchText, null, 'PG', function (data) {
                $('#filter-card-btn').show();

                $('#filter-card-pnl').html(compiledCardSearchListTemplate(data));
            });
        };

        var toggleCardListCheckAll = function (e) {
            var $chk = $(e.target);

            $('.card-filter-chk').prop('checked', $chk.is(':checked'));
        }

        var confirmAddCategory = function (e) {
            e.preventDefault();

            var cardId = $(this).data('card');
            var cardCategoryId = $('.category-select').val();

            $('#add-category-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            itemRationalization.insertCardCategoryXRef(cardCategoryId, cardId, function (data) {
                filterProcedureGroup(e);
            });
        };

        var confirmAddCategory = function (e) {
            e.preventDefault();

            var cardCategoryName = $('#card-category-name').val();

            $('#card-category-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            cards.addCardCategory(cardCategoryName, function (data) {
                refreshPage();
            });
        };

        var removeCardCategory = function (e) {
            e.preventDefault();

            $tr = $(this).closest('tr');

            var cardCategoryId = $tr.data('card-category');
            var name = $tr.data('name');

            var proceed = confirm(`Remove procedure group ${name} from the system?`);
            if (!proceed) return;

            $('#please-wait-modal').modal('show');
            cards.removeCardCategory(cardCategoryId, function (data) {
                filterProcedureGroup(e);
            });
        };

        var removeSpecialty = function (e) {
            e.preventDefault();

            var $tr = $(this).closest('tr');
            var specialtyId = $tr.data('specialty');
            var cardCategoryId = $tr.data('card-category');

            var proceed = confirm('Remove this specialty from procedure group?');
            if (!proceed) return;

            $('#please-wait-modal').modal('show');
            specialty.removeProcedureGroup(specialtyId, cardCategoryId, function (data) {
                filterProcedureGroup(e);
            });
        };

        var removeProcedureProfile = function (e) {
            e.preventDefault();

            var $tr = $(this).closest('tr');
            var procedureProfileId = $tr.data('procedure-profile');
            var cardCategoryId = $tr.data('card-category');

            var proceed = confirm('Remove this OPP from procedure group?');
            if (!proceed) return;

            $('#please-wait-modal').modal('show');
            cards.removeProcedureProfileCardCategory(procedureProfileId, cardCategoryId, function (data) {
                filterProcedureGroup(e);
            });
        };

        var removeProcedureProfileCard = function (e) {
            e.preventDefault();

            var $tr = $(this).closest('tr');
            var procedureProfileId = $tr.data('procedure-profile');
            var cardId = $tr.data('card');

            var proceed = confirm('Remove this card from OPP?');
            if (!proceed) return;

            $('#please-wait-modal').modal('show');
            procedureProfile.deleteProcedureProfileCard(procedureProfileId, cardId, function (data) {
                filterProcedureGroup(e);
            });
        };

        var removeCard = function (e) {
            e.preventDefault();

            var $tr = $(this).closest('tr');
            var cardCategoryXrefId = $tr.data('id');
            
            var proceed = confirm('Remove this card from procedure group?');
            if (!proceed) return;

            $('#please-wait-modal').modal('show');
            itemRationalization.deleteCardCategoryXRef(cardCategoryXrefId, function (data) {
                filterProcedureGroup(e);
            });
        };

        var toggleCategory = function (event) {
            var $dom = $(event.target);
            var $tr = $dom.closest('tr');

            var id = $tr.data('card-category');
            var expanded = $dom.data('e') == 1;
            var $detailRows = $('#search-list-target').find('.detail-row').filter(function () {
                return $(this).data("card-category") == id;
            });

            $dom.data('e', expanded ? '0' : '1');
            $dom.toggleClass('fa-arrow-right').toggleClass('fa-arrow-down');

            if (expanded) {
                $detailRows.slideUp();
            }
            else {
                $detailRows.slideDown();
            }
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });