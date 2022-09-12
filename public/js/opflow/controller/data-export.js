/**
 * /useradmin.html page.
 */
define(['jquery', 
    'handlebars',
    'select2',
        'moment',
    'datepicker',
    'downloadjs',
    'opflow/model/administration',
    'opflow/model/specialty',
    'opflow/model/cards',
        'text!opflow/view/data-export/list.html' ], 
    function ($, hbr, select2, moment, datepicker, downloadjs, administration, specialty, cards,
        listTemplate) {

        var compiledListTemplate = hbr.compile(listTemplate);

        var _users = null;

    var init = function () {

        $(".main-content-row").on("click", '.data-export-btn', exportData);
        $(".main-content-row").on("change", '.specialty-filter', specialtyChanged);
        $(".main-content-row").on("change", '.user-filter', surgeonChanged);

        refreshPage();
    };

        var refreshPage = function () {
            administration.getExportData(function (data) {
                _users = data.Users;

                $('.main-content-row').html(compiledListTemplate(data));

                $('.select2').select2({ width: '400px' });

                $('.main-content-row').find('.supply-select2').select2({
                    width: '400px',
                    ajax: {
                        delay: 250,
                        url: OpFlow.ApiBaseUrl + '/api/item/suppliesPaged',
                        headers: {
                            'Authorization': 'Bearer ' + localStorage.access_token,
                            'Content-Type': 'application/json'
                        }
                    }
                });

                $('.datepicker').datetimepicker({
                    format: 'MM/DD/YYYY'
                });

                $.each($('.specialty-filter'), function (idx, dom) {
                    var $specialty = $(dom);
                    var $tabPane = $specialty.closest('.tab-pane');
                    var $surgeon = $tabPane.find('.user-filter');

                    refreshSurgeon($specialty.val(), $surgeon);
                });

                $.each($('.surgeon-filter'), function (idx, dom) {
                    var $surgeon = $(dom);
                    var $tabPane = $surgeon.closest('.tab-pane');
                    var $card = $tabPane.find('.card-filter');

                    refreshCard($surgeon.val(), $card);
                });
            });
    };

        var exportData = function (e) {
            var $container = $(this).closest('.tab-pane');
            var exportType = $(this).data('type');

            var startDate = $container.find('.start-date').val();
            var endDate = $container.find('.end-date').val();
            var specialtyId = $container.find('.specialty-filter').val();
            var userId = $container.find('.user-filter').val();
            var cardId = $container.find('.card-filter').val();
            var itemId = $container.find('.item-filter').val();
            var locationId = $container.find('.location-filter').val();
            var cardCategoryId = $container.find('.card-category-filter').val();
            var countType = $container.find('.count-type-filter').val();

            var includeColumns = new Array();
            $.each($container.find('.count-include'), function (idx, dom) {
                var $chk = $(dom);
                if ($chk.is(':checked')) {
                    includeColumns.push($chk.data('type'));
                }
            });

            $('#please-wait-modal').modal('show');
            administration.getDataExport(startDate, endDate, specialtyId, userId, cardId,
                itemId, locationId, cardCategoryId, countType, includeColumns, exportType, function (data) {
                $('#please-wait-modal').modal('hide');

                var filename = exportType + '_EXPORT.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var specialtyChanged = function (e) {
            var $specialty = $(this);
            var $tabPane = $specialty.closest('.tab-pane');
            var $surgeon = $tabPane.find('.user-filter');

            refreshSurgeon($specialty.val(), $surgeon);
        };

        var refreshSurgeon = function (specialtyId, $surgeon) {
            $surgeon.empty();
            $surgeon.append($('<option>', {
                value: '',
                text: 'Filter...'
            }));

            if (specialtyId != '') specialtyId = parseInt(specialtyId);

            $.each(_users, function (i, user) {
                if (specialtyId != '' && user.SpecialtyID != specialtyId)
                    return;

                $surgeon.append($('<option>', {
                    value: user.UserID,
                    text: user.Title + ' ' + user.LastName + ', ' + user.FirstName
                }));
            });
        };

        var surgeonChanged = function (e) {
            var $surgeon = $(this);
            var $tabPane = $surgeon.closest('.tab-pane');
            var $card = $tabPane.find('.card-filter');

            refreshCard($surgeon.val(), $card);
        };

        var refreshCard = function (surgeonId, $card) {
            $card.empty();
            $card.append($('<option>', {
                value: '',
                text: 'Filter...'
            }));

            if (surgeonId == '') return;

            cards.search(null, surgeonId, null, null, null, function (cards) {
                $.each(cards, function (i, card) {
                    $card.append($('<option>', {
                        value: card.CardID,
                        text: card.CardDescription
                    }));
                });
            });
        };
       

    // Initialize the page.
    init();

    // Public API
    return {};
});