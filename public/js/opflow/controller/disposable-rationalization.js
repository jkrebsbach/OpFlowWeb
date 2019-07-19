/**
 * /useradmin.html page.
 */
define(['jquery', 
        'handlebars', 
        'downloadjs',
        'moment',
        'lodash',
        'datepicker',
        'select2',
        'opflow/controller/tray-rationalization-partial',
        'opflow/model/item-rationalization',
        'opflow/model/tray-rationalization',
        'text!opflow/view/tray-rationalization/tray-summary.html', 
        'text!opflow/view/tray-rationalization/tray-edit-modal-template.html', 
        'text!opflow/view/tray-rationalization/tray-history-list.html', 
        'text!opflow/view/item-rationalization/item-configuration-header.html', 
        'text!opflow/view/item-rationalization/item-configuration-item-list.html',   
        'text!opflow/view/tray-rationalization/tray-configuration-card-list.html',  
        'text!opflow/view/tray-rationalization/tray-comparison-header.html', 
        'text!opflow/view/tray-rationalization/tray-comparison-list.html',  
        'text!opflow/view/tray-rationalization/tray-detail-header.html', 
        'text!opflow/view/tray-rationalization/tray-detail-list.html',
        'text!opflow/view/tray-rationalization/tray-detail-additional.html',
        'text!opflow/view/tray-rationalization/tray-venn-header.html',    
        'text!opflow/view/tray-rationalization/tray-venn-list.html', 
        'text!opflow/view/tray-rationalization/tray-audit-list.html', 
        'text!opflow/view/tray-rationalization/tray-count-list.html', 
        'text!opflow/view/tray-rationalization/tray-approval-template.html', 
        'text!opflow/view/tray-rationalization/tray-audit-search-modal.html',
        'text!opflow/view/tray-rationalization/tray-audit-case-list.html',
        'text!opflow/view/tray-rationalization/tray-audit-summary-header.html',
        'text!opflow/view/tray-rationalization/tray-audit-summary-list.html', 
        'text!opflow/view/tray-rationalization/analytics-modal-template.html' ], 
    function($, hbr, downloadjs, moment, lodash, datepicker, select2,
        trayRationalizationPartial, itemRationalization, trayRationalization, 
        traySummaryTemplate, editModalTemplate, trayHistoryTemplate,
        configurationHeaderTemplate, configurationItemListTemplate, configurationCardListTemplate, 
        comparisonHeadertemplate, comparisonListTemplate, 
        detailHeadertemplate, detailListTemplate, detailAdditionalTemplate, vennHeaderTemplate, vennListTemplate, 
        auditListTemplate, countListTemplate, approvalTemplate, auditSearchModal, auditCaseListTemplate,
        auditSummaryHeader, auditSummaryListTemplate,
        analyticsModalTemplate) {

        var compiledTraySummaryTemplate = hbr.compile(traySummaryTemplate);
        var compiledModalTemplate = hbr.compile(editModalTemplate);
        var compiledHistoryTemplate = hbr.compile(trayHistoryTemplate);
        var compiledConfigHdr = hbr.compile(configurationHeaderTemplate);
        var compiledConfigItemList = hbr.compile(configurationItemListTemplate);
        var compiledConfigCardList = hbr.compile(configurationCardListTemplate);
        var compiledCompareHdr = hbr.compile(comparisonHeadertemplate);
        var compiledCompareList = hbr.compile(comparisonListTemplate);
        var compiledDetailHdr = hbr.compile(detailHeadertemplate);
        var compiledDetailList = hbr.compile(detailListTemplate);
        var compiledDetailAdditional = hbr.compile(detailAdditionalTemplate);
        var compiledVennHdr = hbr.compile(vennHeaderTemplate);
        var compiledVennList = hbr.compile(vennListTemplate);
        var compiledAuditList = hbr.compile(auditListTemplate);
        var compiledCountList = hbr.compile(countListTemplate);
        var compiledApprovalTemplate = hbr.compile(approvalTemplate);
        var compiledAuditSearch = hbr.compile(auditSearchModal);
        var compiledAuditCaseList = hbr.compile(auditCaseListTemplate);
        var compiledAuditSummaryHdr = hbr.compile(auditSummaryHeader);
        var compiledAuditSummaryList = hbr.compile(auditSummaryListTemplate);

        var compiledAnalyticsModalTemplate = hbr.compile(analyticsModalTemplate);

        var proposals = null;
        var specialties = null;
        var categories = null;
        var eponyms = null;
        var types = null;
        var trays = null;
        var collections = null;
        var surgeons = null;
        var questions = null;
        var vendor = false;

        var proposedTray = null;
    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        $('.content-wrapper').on('click', '.tray-audit-process-btn', showAuditProcess);
        
        $('#item-configuration-header').on('click', '#item-refresh-btn', setupConfiguration);
        
        refreshPage();
    };

    var captureDetail = function() {
        var trays = new Array();
        $.each($('.tray-detail-row'), function(idx, dom) {
            trays.push({
                Type: $(dom).find('.detail-tray-type').val(),
                ItemID: $(dom).find('.detail-tray').val()
            });
        });

        var result = {
            Trays: trays
        };

        return result;
    };

        var applyDetail = function(detailData) {
            if (detailData.Trays == null)
                return;

            var trays = $('.tray-detail-row');
            $.each(detailData.Trays, function(idx, tray) { 
                if (trays.length <= idx) {
                    addDetailTray();
                    trays = $('.tray-detail-row');
                }
                var $tray = $(trays[idx]);
                $tray.find('.detail-tray-type').val(tray.Type);
                applyTrayDetailFilter($tray);
                $tray.find('.detail-tray').val(tray.ItemID);
            });
        };

    var refreshPage = function () {
        var vennTray1 = $('.venn-tray-1').val();
        var vennTray2 = $('.venn-tray-2').val();
        var detailData = captureDetail();

        trayRationalization.getTrayRationalization(function(data) {
            proposals = data.Proposals;
            specialties = data.Specialties;
            categories = data.Categories;
            eponyms = data.Eponyms;
            types = data.Types;
            surgeons = data.Surgeons;
            trays = data.Trays;
            collections = data.Collections;
            questions = data.Questions;
            vendor = data.Vendor;

            trayRationalizationPartial.init(specialties, trays, surgeons, questions, vendor, refreshPage);
            
            $('#item-configuration-header').html(compiledConfigHdr(data));

            $('#edit-tray-proposal-modal').html(compiledModalTemplate(data));
            $('#tray-comparison-header').html(compiledCompareHdr(data));
            $('#tray-detail-header').html(compiledDetailHdr(data));
            $('#tray-venn-header').html(compiledVennHdr(data));
            $('#tray-audit-modal').html(compiledAuditSearch(data));
            $('#tray-audit-summary-header').html(compiledAuditSummaryHdr(data));
            $('#analytics-modal').html(compiledAnalyticsModalTemplate(data)).find('.select2').select2({ width: '400px'});

            $('#audit-summary-start-date').val(moment().format('M/D/YYYY'));
            $('#audit-summary-end-date').val(moment().add(3, 'M').format('M/D/YYYY'));

            $('.venn-tray-1').val(vennTray1);
            $('.venn-tray-2').val(vennTray2);

            applyDetail(detailData);

            $('.datepicker').datetimepicker({
                format: 'MM/DD/YYYY'
            });

            $('#tray-comparison-header .compare-tray').select2({ width: '400px' })
                .on('change', loadComparison);
            
            $('#tray-detail-header .select2').select2({ width: '400px' })
                .on('change', loadDetail);
            
            $('#tray-venn-header .select2').select2({ width: '400px' })
                .on('change', loadVenn);

            $('#tray-audit-modal .select2').select2({ width: '400px' });

            $('#tray-audit-summary-header .select2').select2({ width: '400px' })
                .on('change', loadAuditSummary);
            
            setupConfiguration();
            loadComparison();
            
            loadVenn();
            loadAuditSummary();
        });
    };

        var refreshItemRationalization = function(e) {

        };

        var showAuditProcess = function(e) {
            $('#audit-protocol-modal').modal('show');
        };
        
        var setupConfiguration = function() {
            var configurationTab = $('#item-configuration-list .nav-tabs li.active a').attr('href');

            $('#item-configuration-list #items').text('Loading ...');

            var specialtyId = $('#item-specialty-filter').val();
            var minCost = $('#item-min-cost').val();
            var maxCost = $('#item-max-cost').val();

            itemRationalization.getItems(specialtyId, minCost, maxCost, function(data) {
                proposedTray = data.ProposedTray;

                var activeInstruments = _.filter(data.Instruments, instrument => instrument.HistoryType == null);
                data.Quantity = _.sumBy(activeInstruments, 'Quantity');
                data.SourceQty = _.sumBy(activeInstruments, 'SourceQty');

                data.Eponyms = eponyms;
                data.Types = types;

                $('#proposed-tray-summary').html(compiledTraySummaryTemplate(data));
                
                $('#item-configuration-list #items').html(compiledConfigItemList(data));
                $('#item-configuration-list #cards').html(compiledConfigCardList(data));
                $('#item-configuration-list #tray-audit-list').html(compiledAuditList(data));
                $('#item-configuration-list #tray-count-list').html(compiledCountList(data));
                $('#item-configuration-list #tray-approval').html(compiledApprovalTemplate(data));

                toggleApprovalFilter();

                if (data.ReadOnly) {
                    $('#tray-configuration-list').find('input, select, textarea').attr('disabled', 'disabled');
                    $('.tray-edit-btn').hide();
                } else {
                    $('.tray-edit-btn').show();
                }

                $.each($('select.initializable'), function (index, select) {
                    var $select = $(select);
                    $select.val($select.data('original-value'));
                });

                if (configurationTab != null) {
                    $('#tray-configuration-list a[href="' + configurationTab + '"]').tab('show');
                }
            });
        };
        
        var toggleApprovalFilter = function() {
            var toggle = $('.approval-filter-select').val();
            var $elements = $('#tray-configuration-list #tray-approval').find('.uncounted-card');

            if (toggle == 'A') {
                $elements.show();
            } else {
                $elements.hide();
            }
        };


        var loadComparison = function() {
            var trayId = $('.compare-tray').val();
            var overlap = $('.compare-overlap').val();
            var buffer = $('.compare-buffer').val();

            trayRationalization.trayRationalizationCompare(trayId, overlap, buffer, function(data) {
                if (compareSortField != null) {
                    data = _.orderBy(data, [compareSortField], [compareSortDir]);
                }
            
                $('#tray-comparison-list').html(compiledCompareList(data));
            });
        };

        var loadDetail = function() {
            var proposedTrayId = $('.configure-tray-select').val();
            var cardId = $('.detail-card').val();
            var trayIds = new Array();
            $.each($('.tray-detail-row'), function(idx, row) {
                var $row = $(row);
                var type = $row.find('.detail-tray-type').val();
                var trayId = $row.find('.detail-tray').val();
                if (trayId == '')
                    return;

                trayIds.push({
                    Type: type,
                    ID: trayId
                });
            });

            if (cardId == '' && trayIds.length == 0) {
                $('#tray-detail-list').text('Please select a card or tray for analysis');
                return;
            }

            $('#please-wait-modal').modal('show');
            trayRationalization.trayRationalizationDetail(proposedTrayId, cardId, trayIds, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text().trim();
                data.ProposedTray = {
                    TrayName : proposedName,
                    Quantity : 23
                };

                $('#please-wait-modal').modal('hide');
                $('#tray-detail-list').html(compiledDetailList(data));
            });
        };

        var applyTrayDetailFilter = function($row) {
            var type = $row.find('.detail-tray-type').val();
            var options;
            if (type == 'P') {
                options = proposals.map(function(proposal) {
                    return { ID: proposal.TrayProposalID, Name: proposal.TrayName };
                });
            } else if (type == 'E') {
                options = collections.map(function(collection) {
                    return { ID: collection.ItemID, Name: collection.ItemDescription };
                });
            } else {
                options = trays.map(function(tray) {
                    return { ID: tray.ItemID, Name: tray.ItemDescription };
                });
            }

            var $tray = $row.find('.detail-tray');
            $tray.empty();
            var option = '<option value="">Choose</option>';
            $.each(options, function(idx, value) {
                option += '<option value="' + value.ID + '">' + value.Name + '</option>';
            });
            $tray.append(option);
        };

        var addDetailTray = function(e) {
            e.preventDefault();
            var $row = $(this).closest('div.row');
            $row.after(compiledDetailAdditional({ Trays: trays }));

            
            $row.parent().find('.select2').select2({ width: '400px'})
                .on('change', loadDetail);;
        };

        var removeDetailTray = function(e) {
            e.preventDefault();
            var $row = $(this).closest('div.row');
            $row.remove();
        };

        var editVennData = function() {
            var $button = $(this);
            var instrumentId = $button.data('instrument-id');
            var trayId = $button.data('tray-id');
            var quantity = $button.data('quantity');
            var instrument = $button.data('instrument');

            var $modal = $('#edit-tray-instrument-modal');
            $modal.modal('show');
            $modal.find('.edit-instrument-name').val(instrument);
            $modal.find('.edit-instrument-quantity').val(quantity);
            
            var tray = $button.hasClass('venn-tray');
            $modal.find('.edit-proposed-item-btn').text(tray ? 'Add to Proposed Tray' : 'Save');

            $modal.find('.edit-proposed-item-btn').data('instrument-id', instrumentId);
            $modal.find('.edit-proposed-item-btn').data('tray-id', trayId);
        };

        var editProposedItem = function() {
            var proposedTrayId = $('.configure-tray-select').val();
            var proposedTrayName = $('.configure-tray-select option:selected').text().trim();
            var $modal = $('#edit-tray-instrument-modal');
            var $button = $(this);
            
            var instrumentId = $button.data('instrument-id');
            var trayId = $button.data('tray-id');
            var quantity = $modal.find('.edit-instrument-quantity').val();

            if (quantity == '') {
                alert('Please provide desired quantity');
                return;
            }

             var instruments = [{
                            InstrumentID: instrumentId,
                            TrayItemID: trayId,
                            Quantity: quantity
                        }];

            
            trayRationalization.addProposedTrayItems(proposedTrayId, proposedTrayName, instruments, function(proposedTrayId) {
                $modal.modal('hide');
                refreshPage(proposedTrayId);
            });
        };

        var loadVenn = function() {
            var proposedTrayId = $('.configure-tray-select').val();
            var tray1 = $('.venn-tray-1').val();
            var tray2 = $('.venn-tray-2').val();
            var standardizedTrayID = $('.venn-tray-standard').val();

            $('#venn-canvas').find('.venn-data,.venn-header').remove();
            
            if (tray1 == '' && tray2 == '' && standardizedTrayID == '') {
                $('#venn-summary').html('Please select a card or tray for analysis');
                return;
            }

            trays = [tray1, tray2];

            trayRationalization.trayRationalizationOverlap(proposedTrayId, trays, standardizedTrayID, function(data) {
                $('#venn-summary').html(compiledVennList(data));
            
                vennProposedString(200, data.Proposed, 'venn-data venn-proposed');
                vennProposedString(1250, data.Trays, 'venn-data venn-tray');
                vennProposedString(800, data.Shared, 'venn-data venn-shared');
            });
        };

        var vennProposedString = function(x, trays, className) {
            var canvas = d3.select('svg');
            var y = 220;
            
            $.each(trays, function(i, tray) {
                    canvas.append('text')
                        .attr('x', x)
                        .attr('y', y)
                        .attr('fill', 'green')
                        .attr('class', 'venn-header')
                        .text(tray.TrayName);
                    y += 20;
                    canvas.append('text')
                        .attr('x', x)
                        .attr('y', y)
                        .attr('fill', 'green')
                        .attr('class', 'venn-header')
                        .text('Instrument - Quantity - Used - Cost');
                    y += 20;

                    $.each(tray.Instruments, function(idx, item) {
                        var text = canvas.append('text')
                            .attr('x', x)
                            .attr('y', y)
                            .attr('fill', item.Warning ? 'red' : 'blue')
                            .attr('class', className)
                            .attr('data-instrument-id', item.InstrumentID)
                            .attr('data-tray-id', item.TrayItemID)
                            .attr('data-quantity', item.Quantity)
                            .attr('data-instrument', item.InstrumentName)
                            .text(item.InstrumentName + ' - ' + item.Quantity + ' - ' + item.AvgUsed + ' - $' + item.InstrumentCost);

                        y += 20;
                    });

                    y += 20;
                });
        };

        var auditSurgeonChanged = function(e) {
            var surgeonId = $(e.target).val();
            
            var $cardSelect = $('#tray-audit-modal .audit-case-card');
            $cardSelect.empty();

            if (surgeonId == '') {
                $cardSelect.append('<option value="">Select surgeon</option>');
            } else {
                $cardSelect.append('<option value=""></option>');
                trayRationalization.surgeonCards([surgeonId], function(cards) {
                    $.each(cards, function() {
                        $cardSelect.append($('<option></option')
                            .attr('value', this.CardID)
                            .text(this.OwnerLastName + ' - ' + this.CardDescription));
                    }); 
                });
            }
        };

        var showSearchAuditCase = function() {
            $('#tray-audit-modal').find('.modal-title').text('Add Case for Audit');
            $('.audit-case-search-btn').data('target', 'A');
            $('.add-selected-cases-btn').data('target', 'A');
            $('#tray-audit-modal').modal('show');
        };

        var showSearchCountCase = function() {
            $('#tray-audit-modal').find('.modal-title').text('Add Case for Counting');
            $('.audit-case-search-btn').data('target', 'A');
            $('.add-selected-cases-btn').data('target', 'C');
            $('#tray-audit-modal').modal('show');
        };

        var downloadSummary = function() {
            var trayProposalId = $('.configure-tray-select').val();
            $('#please-wait-modal').modal('show');
            
            trayRationalization.getTraySummary(trayProposalId, function(data) {
                $('#please-wait-modal').modal('hide');

                var proposedName = $('.configure-tray-select option:selected').text().trim();
                var filename = proposedName + ' Tray Summary.pdf';
                var contentType = 'data: application/pdf';
                download(data, filename, contentType);
            });
        };

        var showDownloadAnalytics = function() {
            $('#analytics-modal').modal('show');
        };

        var downloadAnalytics = function() {
            var trayProposalId = $('.configure-tray-select').val();
            $('#analytics-modal').modal('hide');
            $('#please-wait-modal').modal('show');

            var specialtyId = $('#analytic-specialty').val();
            var trayId = $('#analytic-tray').val();

            trayRationalization.getTraySummaryAnalytics(trayProposalId, specialtyId, trayId, function(data) {
                $('#please-wait-modal').modal('hide');

                var proposedName = $('.configure-tray-select option:selected').text().trim();
                var filename = proposedName + ' Tray Summary.pdf';
                var contentType = 'data: application/pdf';
                download(data, filename, contentType);
            });
        };

        var uploadApproval = function() {
            $('#upload-approval-modal').modal('show');
            var type = $(this).data('type');

            $('#file-upload-form').data('type', type);
        };

        var uploadApprovalExecute = function(type) {
            var fileSource = $('#import-file-source')[0];

            if (fileSource.files.length == 0) {
                alert('Please select a file to import');
                return;
            }
            
            var trayProposalId = $('.configure-tray-select').val();
            var file = fileSource.files[0];

            var formData = new FormData();
            formData.append('filename', file, file.name);
            
            $('#upload-approval-modal').modal('hide');
            $('#please-wait-modal').modal('show');

            trayRationalization.putApproval(trayProposalId,
                type,
                formData,
                function(data) {
                    $('#please-wait-modal').modal('hide');
                    $('#import-file-source').val('');
                    refreshPage(trayProposalId);
                });
        };

        var downloadApproval = function(e) {
            e.preventDefault();
            var trayProposalId = $('.configure-tray-select').val();
            var type = $(this).data('type');
            var filename = $(this).data('file');
            
            trayRationalization.getTrayApproval(trayProposalId, type, function(data) {
                var contentType = 'data: application/octet-stream';
                download(data, filename, contentType);
            });
        };

        var searchAuditCase = function() {
            var trayProposalId = $('.configure-tray-select').val();

            var surgeonUserId = $('.audit-case-surgeon').val();
            var specialtyId = $('.audit-case-specialty').val();
            var trayId = $('.audit-case-tray').val();
            var cardId = $('.audit-case-card').val();
            var beginDate = $('.audit-case-begin-date').val();
            var endDate = $('.audit-case-end-date').val();
            var target = $(this).data('target');
            
            $('#tray-audit-search-pnl').html('Searching...');

            trayRationalization.searchCases(trayProposalId,
                surgeonUserId,
                specialtyId,
                trayId,
                cardId,
                beginDate,
                endDate,
                target,
                function(data) {
                    $('#tray-audit-search-pnl').html(compiledAuditCaseList(data));
                });
        };

        var addAuditCases = function() {
            var surgeries = new Array();
            var target = $(this).data('target');

            $.each($('#tray-audit-search-pnl input'), function(idx, row) {
                var checked = $(this).is(':checked');
                if (checked) {
                    surgeries.push($(this).data('surgery-id'));
                }
            });
            
            if (surgeries.length == 0) {
                alert('No cases selected');
                return;
            }

            $('#tray-audit-modal').modal('hide');

            var proposedTrayId = $('.configure-tray-select').val();
            
            trayRationalization.addCaseAudit(proposedTrayId, surgeries, target, function(data) {
                refreshPage(proposedTrayId);
            });
        };

        var markCaseAudited = function() {
            var $button = $(this);
            var proposedTrayId = $('.configure-tray-select').val();
            var $row = $button.closest('tr');
            var surgeryId = $button.data('surgery-id');
            var target = $button.data('target');
            var scrubTechUserId = $row.find('.scrub-tech-user').val();

            if (scrubTechUserId == '') {
                alert('Please select auditing scrub technician');
                return;
            }

            trayRationalization.updateCaseAudit(proposedTrayId, surgeryId, scrubTechUserId, target, function(data) {
                refreshPage(proposedTrayId);
            });
        };

        var deleteCaseAudit = function(e) {
            e.preventDefault();
            var proceed = confirm('Delete this case?');

            if (!proceed)
                return;
            
            var proposedTrayId = $('.configure-tray-select').val();
            var surgeryId = $(this).data('surgery-id');
            var target = $(this).data('target');
            
            trayRationalization.deleteCaseAudit(proposedTrayId,
                surgeryId,
                target,
                function(data) {
                    refreshPage(proposedTrayId);
                });
        };

        var trayAuditExport = function() {
            var proposedTrayId = $('.configure-tray-select').val();

            trayRationalization.getTrayAuditExport(proposedTrayId, 'A', null, null, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text();
                var filename = proposedName + ' Audit Assignment.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var trayCountExport = function() {
            var proposedTrayId = $('.configure-tray-select').val();

            trayRationalization.getTrayAuditExport(proposedTrayId, 'C', null, null, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text();
                var filename = proposedName + ' Count Assignment.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var summaryAuditExport = function() {
            var auditType = $('#audit-summary-filter-type').val();
            var startDate = $('#audit-summary-start-date').val();
            var endDate = $('#audit-summary-end-date').val();

            trayRationalization.getTrayAuditExport(null, auditType, startDate, endDate, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text();
                var filename = proposedName + ' Audit Summary.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var updateCountDetails = function() {
            var $container = $(this).closest('.tab-content');
            updateTrayAuditDetails($container, 'C');
        };

        var updateAuditDetails = function() {
            var $container = $(this).closest('.tab-content');
            updateTrayAuditDetails($container, 'A');
        };

        var updateTrayAuditDetails = function ($container, target) {
            var proposedTrayId = $('.configure-tray-select').val();

            var audits = new Array();
            $.each($container.find('.audit-summary-row'),
                function(idx, row) {
                    var $row = $(row);
                    audits.push({
                        SurgeryID: $row.data('surgery-id'),
                        SurgeryCpts: [
                            $row.find('.cpt-code-1').val(),
                            $row.find('.cpt-code-2').val(),
                            $row.find('.cpt-code-3').val()
                        ],
                        Comments: $row.find('.comments').val()
                });
            });

            trayRationalization.updateTrayAuditDetails(proposedTrayId, audits, target, function(data) {
                refreshPage(proposedTrayId);
            });
        };

        var loadAuditSummary = function() {
            var trayId = $('#audit-summary-filter-tray').val();
            var auditType = $('#audit-summary-filter-type').val();
            var specialtyId = $('#audit-summary-filter-specialty').val();
            var startDate = $('#audit-summary-start-date').val();
            var endDate = $('#audit-summary-end-date').val();

            trayRationalization.getAuditSummary(auditType, trayId, specialtyId, startDate, endDate, function(data) {
                $('#tray-audit-summary-list').html(compiledAuditSummaryList(data));
            });
        };
    
        // Initialize the page.
        init();

    // Public API
    return {};
});